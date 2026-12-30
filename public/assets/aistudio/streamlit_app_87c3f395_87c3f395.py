
# SETUP, IMPORTS, DATABASE AND AUTHENTICATION
# ============================================================

from pathlib import Path
import sqlite3
import hashlib
import secrets
import hmac
import os
import random
from datetime import date, datetime, timedelta

import streamlit as st
import pandas as pd
import numpy as np
import plotly.express as px
import joblib
import base64

# ---------------- PAGE CONFIGURATION ----------------

st.set_page_config(
    page_title="AgroMaxx | Smart Agriculture",
    page_icon="🌱",
    layout="wide",
    initial_sidebar_state="collapsed"
)


# ---------------- PROJECT PATHS ----------------

BASE_DIR = Path(__file__).resolve().parent

DB_NAME = BASE_DIR / "agromaxx.db"
MODEL_PATH = BASE_DIR / "crop_model.pkl"
LOGIN_BG_PATH = BASE_DIR / "assets" / "login_bg.jpg"


# ---------------- APP SETTINGS ----------------

APP_NAME = "AgroMaxx"
APP_TAGLINE = "Smart Crop Recommendation & Market Insights"

LANGUAGES = [
    "English",
    "मराठी",
    "हिन्दी",
    "ગુજરાતી",
    "ਪੰਜਾਬੀ",
    "বাংলা",
    "தமிழ்",
    "తెలుగు",
    "ಕನ್ನಡ",
    "മലയാളം"
]


# ---------------- DATABASE CONNECTION ----------------

def get_db_connection():
    conn = sqlite3.connect(DB_NAME, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


# ---------------- DATABASE INITIALIZATION ----------------

def initialize_database():

    conn = get_db_connection()
    cursor = conn.cursor()

    # Users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            salt TEXT,
            password_hash TEXT,
            created_at TEXT
        )
    """)

    # Safe migration for older users table
    user_columns = [
        row["name"]
        for row in cursor.execute("PRAGMA table_info(users)").fetchall()
    ]

    if "salt" not in user_columns:
        cursor.execute("ALTER TABLE users ADD COLUMN salt TEXT")

    if "password_hash" not in user_columns:
        cursor.execute("ALTER TABLE users ADD COLUMN password_hash TEXT")

    if "created_at" not in user_columns:
        cursor.execute("ALTER TABLE users ADD COLUMN created_at TEXT")

    # Market prices table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS market_prices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            crop TEXT NOT NULL,
            market TEXT NOT NULL,
            price REAL NOT NULL,
            date TEXT,
            state TEXT,
            source TEXT DEFAULT 'User Entered'
        )
    """)

    # Crop library table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS crop_library (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            crop_name TEXT UNIQUE NOT NULL,
            category TEXT,
            season TEXT,
            description TEXT
        )
    """)

    # Cart transaction history
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            item_name TEXT NOT NULL,
            quantity REAL NOT NULL,
            unit_price REAL NOT NULL,
            total_amount REAL NOT NULL,
            transaction_date TEXT NOT NULL,
            status TEXT DEFAULT 'Completed'
        )
    """)

    conn.commit()
    conn.close()


initialize_database()


# ---------------- PASSWORD SECURITY ----------------

def hash_password(password, salt=None):

    if salt is None:
        salt = secrets.token_hex(16)

    password_hash = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        100000
    ).hex()

    return salt, password_hash


def verify_password(password, salt, saved_hash):

    if not salt or not saved_hash:
        return False

    _, entered_hash = hash_password(password, salt)

    return hmac.compare_digest(entered_hash, saved_hash)


# ---------------- USER REGISTRATION ----------------

def create_user(username, password):

    username = username.strip()

    if not username or not password:
        return False, "Username and password are required."

    if len(username) < 3:
        return False, "Username must contain at least 3 characters."

    if len(password) < 6:
        return False, "Password must contain at least 6 characters."

    salt, password_hash = hash_password(password)

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("""
            INSERT INTO users (
                username,
                salt,
                password_hash,
                created_at
            )
            VALUES (?, ?, ?, ?)
        """, (
            username,
            salt,
            password_hash,
            datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        ))

        conn.commit()
        return True, "Account created successfully!"

    except sqlite3.IntegrityError:
        return False, "This username already exists. Please choose another."

    finally:
        conn.close()


# ---------------- USER LOGIN ----------------

def authenticate_user(username, password):

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT username, salt, password_hash
        FROM users
        WHERE username = ?
    """, (username.strip(),))

    user = cursor.fetchone()
    conn.close()

    if user is None:
        return False

    return verify_password(
        password,
        user["salt"],
        user["password_hash"]
    )


# ---------------- ADMIN LOGIN ----------------

def authenticate_admin(username, password):

    admin_username = os.getenv("AGROMAXX_ADMIN_USERNAME", "admin")
    admin_password = os.getenv("AGROMAXX_ADMIN_PASSWORD", "")

    if not admin_password:
        return False, (
            "Admin password is not configured. "
            "Set AGROMAXX_ADMIN_PASSWORD in your terminal first."
        )

    valid_username = hmac.compare_digest(
        username.strip(),
        admin_username
    )

    valid_password = hmac.compare_digest(
        password,
        admin_password
    )

    if valid_username and valid_password:
        return True, "Admin login successful."

    return False, "Invalid admin username or password."


# ---------------- MARKET DATA HELPERS ----------------

def get_market_data():

    conn = get_db_connection()

    try:
        data = pd.read_sql_query(
            "SELECT * FROM market_prices ORDER BY date DESC",
            conn
        )
    except Exception:
        data = pd.DataFrame()

    finally:
        conn.close()

    return data


def save_market_price(
    crop,
    market,
    price,
    price_date=None,
    state="Maharashtra",
    source="User Entered"
):

    if price_date is None:
        price_date = date.today().isoformat()

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO market_prices (
            crop,
            market,
            price,
            date,
            state,
            source
        )
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        crop,
        market,
        float(price),
        str(price_date),
        state,
        source
    ))

    conn.commit()
    conn.close()


# ---------------- TRANSACTION HELPERS ----------------

def save_transaction(
    username,
    item_name,
    quantity,
    unit_price
):

    total_amount = float(quantity) * float(unit_price)

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO transactions (
            username,
            item_name,
            quantity,
            unit_price,
            total_amount,
            transaction_date,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        username,
        item_name,
        float(quantity),
        float(unit_price),
        total_amount,
        datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "Completed"
    ))

    conn.commit()
    conn.close()

    return total_amount


def get_user_transactions(username):

    conn = get_db_connection()

    data = pd.read_sql_query("""
        SELECT
            id,
            item_name,
            quantity,
            unit_price,
            total_amount,
            transaction_date,
            status
        FROM transactions
        WHERE username = ?
        ORDER BY id DESC
    """, conn, params=(username,))

    conn.close()

    return data


# ---------------- MODEL LOADING ----------------

@st.cache_resource
def load_crop_model():

    if not MODEL_PATH.exists():
        return None

    try:
        return joblib.load(MODEL_PATH)
    except Exception:
        return None


# ---------------- SESSION STATE ----------------

if "logged_in" not in st.session_state:
    st.session_state.logged_in = False

if "username" not in st.session_state:
    st.session_state.username = ""

if "user_role" not in st.session_state:
    st.session_state.user_role = "user"

if "selected_page" not in st.session_state:
    st.session_state.selected_page = "Home"

if "cart" not in st.session_state:
    st.session_state.cart = []

if "language" not in st.session_state:
    st.session_state.language = "English"

if "weather_city" not in st.session_state:
    st.session_state.weather_city = "Nashik"


# DESIGN, LOGIN, SIGNUP AND ADMIN LOGIN
# ============================================================


# ---------------- CUSTOM CSS ----------------

def load_custom_css():

    st.markdown("""
    <style>

    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');

    html, body, [class*="css"] {
        font-family: 'Poppins', sans-serif;
    }

    .stApp {
        background: linear-gradient(135deg, #f4fbf4 0%, #edf7ef 100%);
    }

    #MainMenu {
        visibility: hidden;
    }

    footer {
        visibility: hidden;
    }

    header[data-testid="stHeader"] {
        background: transparent;
    }

    .hero-section {
        padding: 35px;
        border-radius: 22px;
        background: linear-gradient(120deg, #123d25, #237a43);
        color: white;
        margin-bottom: 25px;
        box-shadow: 0 8px 25px rgba(0,0,0,0.12);
    }

    .hero-section h1 {
        color: white;
        font-size: 38px;
        font-weight: 800;
        margin-bottom: 8px;
    }

    .hero-section p {
        color: #e6f5e9;
        font-size: 16px;
    }

    .section-heading {
        color: #174d2b;
        font-size: 25px;
        font-weight: 700;
        margin-top: 15px;
        margin-bottom: 15px;
    }

    .feature-card {
        background: white;
        padding: 22px;
        border-radius: 18px;
        border: 1px solid #e2eee4;
        box-shadow: 0 5px 18px rgba(0,0,0,0.05);
        min-height: 150px;
        margin-bottom: 12px;
    }

    .feature-card h3 {
        color: #176236;
        font-size: 19px;
        margin-bottom: 8px;
    }

    .feature-card p {
        color: #607267;
        font-size: 13px;
    }

    .auth-card {
        background: white;
        padding: 28px;
        border-radius: 20px;
        border: 1px solid #e0ebe2;
        box-shadow: 0 8px 30px rgba(0,0,0,0.08);
    }

    .small-note {
        color: #718078;
        font-size: 12px;
    }

    .metric-card {
        background: white;
        padding: 18px;
        border-radius: 15px;
        border: 1px solid #e3eee5;
        text-align: center;
        box-shadow: 0 4px 14px rgba(0,0,0,0.04);
    }

    .metric-card h2 {
        color: #176236;
        font-size: 26px;
        margin: 5px;
    }

    .metric-card p {
        color: #718078;
        font-size: 13px;
        margin: 0;
    }

    .stButton > button {
        border-radius: 10px;
        font-weight: 600;
        min-height: 42px;
        border: none;
    }

    .stButton > button[kind="primary"] {
        background: linear-gradient(90deg, #176236, #269650);
        color: white;
    }

        /* Login heading and text bold */
    .login-title {
        font-size: 38px !important;
        font-weight: 900 !important;
        color: #ffffff !important;
        text-shadow: 2px 2px 8px rgba(0,0,0,0.8);
    }

    .login-subtitle {
        font-size: 18px !important;
        font-weight: 800 !important;
        color: #ffffff !important;
        text-shadow: 1px 1px 5px rgba(0,0,0,0.8);
    }

    .stTextInput label,
    .stCheckbox label {
        color: #ffffff !important;
        font-weight: 800 !important;
    }

    .stTabs [data-baseweb="tab"] {
        font-weight: 800 !important;
    }

    .stButton button {
        font-weight: 900 !important;
    }
    .stTabs [data-baseweb="tab-list"] {
        gap: 10px;
    }

    .stTabs [data-baseweb="tab"] {
        border-radius: 10px;
        padding: 10px 22px;
    }

    div[data-testid="stMetric"] {
        background: white;
        border: 1px solid #e3eee5;
        padding: 14px;
        border-radius: 14px;
    }
.stTextInput input {
    color: #222222 !important;
    -webkit-text-fill-color: #222222 !important;
    background-color: #ffffff !important;
    font-weight: 700 !important;
    caret-color: #222222 !important;
}

.stTextInput input::placeholder {
    color: #777777 !important;
    opacity: 1 !important;
}
    </style>
    """, unsafe_allow_html=True)


load_custom_css()


# ---------------- AUTHENTICATION SCREEN ----------------


# ---------------- LOGIN BACKGROUND CSS ----------------

def get_login_background_css():

    if LOGIN_BG_PATH.exists():

        with open(LOGIN_BG_PATH, "rb") as image_file:
            encoded = base64.b64encode(
                image_file.read()
            ).decode()

        return f"""
        background-image:
        linear-gradient(rgba(8,25,15,.35), rgba(8,25,15,.48)),
        url("data:image/jpeg;base64,{encoded}");
        """

    return """
    background:
    linear-gradient(135deg, #163d2b, #538b50);
    """


# ---------------- AUTHENTICATION PAGE ----------------

def show_authentication_page():

    background_css = get_login_background_css()

    st.markdown(f"""
    <style>

    [data-testid="stAppViewContainer"] {{
        {background_css}
        background-size: cover !important;
        background-position: center !important;
        background-attachment: fixed !important;
    }}

    [data-testid="stHeader"] {{
        background: transparent !important;
    }}

    [data-testid="stMain"] {{
        background: transparent !important;
    }}

    [data-testid="stMainBlockContainer"] {{
        max-width: 1100px;
        padding-top: 2rem;
    }}

    .login-brand {{
        text-align: center;
        color: white;
        margin-bottom: 12px;
        text-shadow: 0 3px 15px rgba(0,0,0,.4);
        animation: fadeUp .8s ease;
    }}

    .login-brand h1 {{
        color: white;
        font-size: 48px;
        font-weight: 800;
        margin-bottom: 3px;
    }}

    .login-brand p {{
        color: white;
        letter-spacing: 3px;
        font-size: 13px;
        font-weight: 600;
    }}

    .login-heading {{
        text-align: center;
        color: white;
        margin-bottom: 20px;
        text-shadow: 0 2px 10px rgba(0,0,0,.4);
    }}

    .login-heading h2 {{
        color: white;
        font-size: 27px;
        font-weight: 700;
    }}

    .login-heading p {{
        color: #f2fff3;
        font-size: 14px;
    }}

    [data-testid="stTabs"] {{
        background: rgba(255,255,255,.17);
        border: 1px solid rgba(255,255,255,.4);
        border-radius: 24px;
        padding: 25px;
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        box-shadow: 0 20px 55px rgba(0,0,0,.25);
        animation: fadeUp .9s ease;
    }}

    [data-testid="stTabs"] [data-baseweb="tab-list"] {{
        justify-content: center;
        gap: 10px;
        background: rgba(255,255,255,.12);
        padding: 7px;
        border-radius: 13px;
    }}

    [data-testid="stTabs"] button[role="tab"] {{
        color: white !important;
        font-weight: 600;
        border-radius: 10px;
    }}

    [data-testid="stTabs"] button[role="tab"][aria-selected="true"] {{
        background: rgba(255,255,255,.28);
    }}

    [data-testid="stTabs"] h3 {{
        color: white !important;
        text-align: center;
    }}

    [data-testid="stTabs"] label,
    [data-testid="stTabs"] p {{
        color: white !important;
    }}

    [data-testid="stTabs"] input {{
        background: rgba(255,255,255,.2) !important;
        color: white !important;
        border: 1px solid rgba(255,255,255,.55) !important;
        border-radius: 12px !important;
        min-height: 45px;
    }}

    [data-testid="stTabs"] input::placeholder {{
        color: rgba(255,255,255,.75) !important;
    }}

    [data-testid="stTabs"] .stButton button,
    [data-testid="stTabs"] [data-testid="stFormSubmitButton"] button {{
        background: linear-gradient(100deg,#a4df65,#42b879,#21865d);
        color: white;
        border: none;
        border-radius: 12px;
        min-height: 48px;
        font-weight: 700;
        transition: all .25s ease;
    }}

    [data-testid="stTabs"] .stButton button:hover,
    [data-testid="stTabs"] [data-testid="stFormSubmitButton"] button:hover {{
        transform: translateY(-3px);
        box-shadow: 0 9px 22px rgba(0,0,0,.25);
    }}

    .login-footer {{
        color: white;
        text-align: center;
        font-size: 12px;
        margin-top: 22px;
        text-shadow: 0 2px 8px rgba(0,0,0,.5);
    }}

    @keyframes fadeUp {{
        from {{
            opacity: 0;
            transform: translateY(20px);
        }}
        to {{
            opacity: 1;
            transform: translateY(0);
        }}
    }}

    </style>
    """, unsafe_allow_html=True)

    st.markdown("""
    <div class="login-brand">
        <h1>🌱 AgroMaxx</h1>
        <p>SMART FARMING • BETTER FUTURE</p>
    </div>

    <div class="login-heading">
        <h2>Welcome to AgroMaxx</h2>
        <p>Grow smarter. Farm better. Build a brighter future.</p>
    </div>
    """, unsafe_allow_html=True)

    left, center, right = st.columns([1, 1.05, 1])

    with center:

        login_tab, signup_tab, admin_tab = st.tabs([
            "🔐 Login",
            "✨ Sign Up",
            "🛡️ Admin"
        ])

        # ---------------- USER LOGIN ----------------

        with login_tab:

            st.markdown("### Welcome Back")

            show_password = st.checkbox(
                "Show password",
                key="show_login_password"
            )

            with st.form("user_login_form"):

                username = st.text_input(
                    "Username",
                    placeholder="Enter your username",
                    key="login_username"
                )

                password = st.text_input(
                    "Password",
                    type="default" if show_password else "password",
                    placeholder="Enter your password",
                    key="login_password"
                )

                remember = st.checkbox(
                    "Remember me",
                    value=True
                )

                submitted = st.form_submit_button(
                    "Login to AgroMaxx",
                    use_container_width=True,
                    type="primary"
                )

            if submitted:

                if not username.strip() or not password:
                    st.error("Please enter username and password.")

                elif authenticate_user(username, password):

                    st.session_state.logged_in = True
                    st.session_state.username = username.strip()
                    st.session_state.user_role = "user"
                    st.session_state.selected_page = "Home"
                    st.session_state.remember_me = remember

                    st.success("Welcome to AgroMaxx!")
                    st.rerun()

                else:
                    st.error("Invalid username or password.")

        # ---------------- SIGN UP ----------------

        with signup_tab:

            st.markdown("### Create Your Account")

            with st.form("user_signup_form"):

                new_username = st.text_input(
                    "Username",
                    placeholder="Choose a username"
                )

                new_password = st.text_input(
                    "Password",
                    type="password",
                    placeholder="Minimum 6 characters"
                )

                confirm_password = st.text_input(
                    "Confirm Password",
                    type="password",
                    placeholder="Enter password again"
                )

                signup = st.form_submit_button(
                    "Create Account",
                    use_container_width=True,
                    type="primary"
                )

            if signup:

                if new_password != confirm_password:
                    st.error("Passwords do not match.")

                else:

                    success, message = create_user(
                        new_username,
                        new_password
                    )

                    if success:
                        st.success(message)
                        st.info("Please open Login and sign in.")

                    else:
                        st.error(message)

        # ---------------- ADMIN LOGIN ----------------

        with admin_tab:

            st.markdown("### Administrator Access")

            with st.form("admin_login_form"):

                admin_username = st.text_input(
                    "Admin Username",
                    value="admin"
                )

                admin_password = st.text_input(
                    "Admin Password",
                    type="password"
                )

                admin_submit = st.form_submit_button(
                    "Admin Login",
                    use_container_width=True,
                    type="primary"
                )

            if admin_submit:

                success, message = authenticate_admin(
                    admin_username,
                    admin_password
                )

                if success:

                    st.session_state.logged_in = True
                    st.session_state.username = admin_username.strip()
                    st.session_state.user_role = "admin"
                    st.session_state.selected_page = "Home"

                    st.success(message)
                    st.rerun()

                else:
                    st.error(message)

    st.markdown("""
    <div class="login-footer">
        © 2026 AgroMaxx | Smart Crop Recommendation & Market Insights
        <br>
        Smart Decisions Today, Better Harvest Tomorrow.
    </div>
    """, unsafe_allow_html=True)

# ---------------- LOGOUT ----------------

def logout_user():

    st.session_state.logged_in = False
    st.session_state.username = ""
    st.session_state.user_role = "user"
    st.session_state.selected_page = "Home"
    st.session_state.cart = []

    st.rerun()

    st.session_state.show_login_page = False

# ---------------- WELCOME PAGE ----------------

def show_welcome_page():

    st.markdown("""
    <style>
    .gov-header {
        background: #ffffff;
        padding: 18px 25px;
        border-bottom: 3px solid #188344;
        border-radius: 10px;
        margin-bottom: 20px;
    }

    .gov-header h2 {
        color: #176b38;
        font-size: 27px;
        font-weight: 900;
        margin: 0;
    }

    .welcome-banner {
        background: linear-gradient(120deg, #124d2b, #21834b);
        padding: 55px 35px;
        border-radius: 16px;
        color: white;
        text-align: center;
        margin-bottom: 25px;
    }

    .welcome-banner h1 {
        color: white;
        font-size: 42px;
        font-weight: 900;
    }

    .welcome-banner p {
        color: white;
        font-size: 18px;
        font-weight: 600;
    }

    .service-card {
        background: white;
        border: 1px solid #dce9df;
        border-radius: 14px;
        padding: 20px;
        min-height: 155px;
        box-shadow: 0 3px 12px rgba(0,0,0,0.06);
        margin-bottom: 15px;
    }

    .service-card h4 {
        color: #176b38;
        font-weight: 800;
    }

    .service-card p {
        color: #444444;
        font-size: 14px;
    }

    .section-heading {
        color: #176b38;
        font-weight: 900;
        margin-top: 25px;
    }

    </style>
    """, unsafe_allow_html=True)

    # HEADER
    st.markdown("""
    <div class="gov-header">
        <h2>🌱 AgroMaxx</h2>
        <p style="color:#444;margin:5px 0 0;">
        Smart Agriculture Information Portal
        </p>
    </div>
    """, unsafe_allow_html=True)

    # NAVIGATION
    st.markdown("""
    <p style="text-align:center;color:#176b38;font-weight:800;">
    🏠 HOME　 |　 ABOUT US　 |　 FARMER SERVICES　 |　 CONTACT
    </p>
    """, unsafe_allow_html=True)

    # MAIN BANNER
    st.markdown("""
    <div class="welcome-banner">
        <h1>Welcome to AgroMaxx 🌾</h1>
        <p>Smart Farming, Better Future</p>
        <p>
        Empowering Farmers with Smart Technology,
        Agricultural Information and Market Insights.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # INTRODUCTION
    st.markdown(
        '<h2 class="section-heading">About AgroMaxx</h2>',
        unsafe_allow_html=True
    )

    st.write("""
    AgroMaxx is a Smart Agriculture Assistant designed to help
    farmers make better farming decisions.

    It provides useful information about crop recommendations,
    weather conditions, market prices and fertilizer guidance
    through a simple digital platform.
    """)

    # SERVICES
    st.markdown(
        '<h2 class="section-heading">Our Farmer Services</h2>',
        unsafe_allow_html=True
    )

    c1, c2, c3 = st.columns(3)

    with c1:
        st.markdown("""
        <div class="service-card">
        <h4>🌱 Crop Recommendation</h4>
        <p>Get suitable crop suggestions for better farming decisions.</p>
        </div>
        """, unsafe_allow_html=True)

    with c2:
        st.markdown("""
        <div class="service-card">
        <h4>🌦️ Weather Information</h4>
        <p>Understand weather conditions and forecasts.</p>
        </div>
        """, unsafe_allow_html=True)

    with c3:
        st.markdown("""
        <div class="service-card">
        <h4>📈 Mandi Prices</h4>
        <p>Explore agricultural market prices and comparisons.</p>
        </div>
        """, unsafe_allow_html=True)

    c4, c5, c6 = st.columns(3)

    with c4:
        st.markdown("""
        <div class="service-card">
        <h4>📚 Crop Library</h4>
        <p>Explore crop information and cultivation guidance.</p>
        </div>
        """, unsafe_allow_html=True)

    with c5:
        st.markdown("""
        <div class="service-card">
        <h4>🧪 Fertilizer Guide</h4>
        <p>Learn about fertilizer usage and crop nutrition.</p>
        </div>
        """, unsafe_allow_html=True)

    with c6:
        st.markdown("""
        <div class="service-card">
        <h4>🤖 Farming Assistant</h4>
        <p>Get help with common farming questions.</p>
        </div>
        """, unsafe_allow_html=True)

    # LOGIN BUTTON
    st.markdown("---")
    st.markdown(
        "<h3 style='text-align:center;color:#176b38;'>"
        "Start Your Smart Farming Journey</h3>",
        unsafe_allow_html=True
    )

    col1, col2, col3 = st.columns([1, 2, 1])

    with col2:
        if st.button("🔐 Login / Register", use_container_width=True):
            st.session_state.show_login_page = True
            st.rerun()

    st.markdown("""
    <hr>
    <p style="text-align:center;color:gray;">
    © 2026 AgroMaxx | Smart Agriculture Information Portal
    </p>
    """, unsafe_allow_html=True)


# ---------------- PAGE ROUTING ----------------

if "show_login_page" not in st.session_state:
    st.session_state.show_login_page = False

if not st.session_state.logged_in:

    if st.session_state.show_login_page:
        show_authentication_page()
    else:
        show_welcome_page()

    st.stop()


# HOME, CROP RECOMMENDATION, CROP LIBRARY AND WEATHER
# ============================================================


# ---------------- HOME DASHBOARD ----------------

def show_home():

    st.markdown("""
    <div class="hero-section">
        <h1>🌱 Welcome to AgroMaxx</h1>
        <p>Your Smart Agriculture Assistant</p>
        <p>Smart Decisions Today, Better Harvest Tomorrow.</p>
    </div>
    """, unsafe_allow_html=True)

    st.markdown(
        f"### Welcome, {st.session_state.username}! 👋"
    )

    market_data = get_market_data()

    conn = get_db_connection()
    user_count = conn.execute(
        "SELECT COUNT(*) FROM users"
    ).fetchone()[0]

    transaction_count = conn.execute(
        "SELECT COUNT(*) FROM transactions WHERE username = ?",
        (st.session_state.username,)
    ).fetchone()[0]

    conn.close()

    col1, col2, col3, col4 = st.columns(4)

    with col1:
        st.markdown("""
        <div class="metric-card">
            <p>🌾 Crop Library</p>
            <h2>100+</h2>
            <p>Crop information</p>
        </div>
        """, unsafe_allow_html=True)

    with col2:
        st.markdown(f"""
        <div class="metric-card">
            <p>📊 Market Records</p>
            <h2>{len(market_data)}</h2>
            <p>Saved price records</p>
        </div>
        """, unsafe_allow_html=True)

    with col3:
        st.markdown(f"""
        <div class="metric-card">
            <p>👥 Registered Users</p>
            <h2>{user_count}</h2>
            <p>AgroMaxx accounts</p>
        </div>
        """, unsafe_allow_html=True)

    with col4:
        st.markdown(f"""
        <div class="metric-card">
            <p>🛒 My Transactions</p>
            <h2>{transaction_count}</h2>
            <p>Completed records</p>
        </div>
        """, unsafe_allow_html=True)

    st.markdown(
        '<div class="section-heading">Explore AgroMaxx</div>',
        unsafe_allow_html=True
    )

    feature_col1, feature_col2, feature_col3 = st.columns(3)

    with feature_col1:
        st.markdown("""
        <div class="feature-card">
            <h3>🌾 Crop Recommendation</h3>
            <p>Find suitable crops using soil nutrients,
            temperature, humidity, pH and rainfall.</p>
        </div>
        """, unsafe_allow_html=True)

        st.markdown("""
        <div class="feature-card">
            <h3>🌱 Crop Library</h3>
            <p>Explore information about Indian crops,
            their seasons and categories.</p>
        </div>
        """, unsafe_allow_html=True)

    with feature_col2:
        st.markdown("""
        <div class="feature-card">
            <h3>🌦️ Weather Dashboard</h3>
            <p>View weather inputs, rainfall, humidity,
            wind and forecast-style information.</p>
        </div>
        """, unsafe_allow_html=True)

        st.markdown("""
        <div class="feature-card">
            <h3>📈 Mandi Prices</h3>
            <p>Explore saved mandi prices and compare
            crop prices across markets.</p>
        </div>
        """, unsafe_allow_html=True)

    with feature_col3:
        st.markdown("""
        <div class="feature-card">
            <h3>🧪 Fertilizer Guide</h3>
            <p>Understand NPK nutrients and basic
            fertilizer selection guidance.</p>
        </div>
        """, unsafe_allow_html=True)

        st.markdown("""
        <div class="feature-card">
            <h3>🛒 Cart & Transactions</h3>
            <p>Manage your cart and maintain
            transaction records.</p>
        </div>
        """, unsafe_allow_html=True)

    st.info(
        "Note: Weather and market information entered manually "
        "or generated for demonstration must not be treated as "
        "live official data."
    )


# ---------------- CROP RECOMMENDATION ----------------

def show_crop_recommendation():

    st.markdown(
        '<div class="section-heading">🌾 Smart Crop Recommendation</div>',
        unsafe_allow_html=True
    )

    st.write(
        "Enter your soil and climate values to get suitable crop suggestions."
    )

    model = load_crop_model()

    if model is None:
        st.error(
            "Crop model could not be loaded. Please check "
            "that crop_model.pkl exists in your AgroMaxx folder."
        )
        return

    st.markdown("### Enter Soil & Weather Details")

    with st.form("crop_recommendation_form"):

        col1, col2, col3 = st.columns(3)

        with col1:
            nitrogen = st.number_input(
                "Nitrogen (N)",
                min_value=0.0,
                max_value=200.0,
                value=50.0,
                step=1.0
            )

            phosphorus = st.number_input(
                "Phosphorus (P)",
                min_value=0.0,
                max_value=200.0,
                value=50.0,
                step=1.0
            )

            potassium = st.number_input(
                "Potassium (K)",
                min_value=0.0,
                max_value=250.0,
                value=50.0,
                step=1.0
            )

        with col2:
            temperature = st.number_input(
                "Temperature (°C)",
                min_value=0.0,
                max_value=60.0,
                value=25.0,
                step=0.5
            )

            humidity = st.number_input(
                "Humidity (%)",
                min_value=0.0,
                max_value=100.0,
                value=70.0,
                step=1.0
            )

        with col3:
            ph = st.number_input(
                "Soil pH",
                min_value=0.0,
                max_value=14.0,
                value=6.5,
                step=0.1
            )

            rainfall = st.number_input(
                "Rainfall (mm)",
                min_value=0.0,
                max_value=5000.0,
                value=100.0,
                step=5.0
            )

        submitted = st.form_submit_button(
            "🌱 Recommend Best Crops",
            type="primary",
            use_container_width=True
        )

    if submitted:

        input_data = pd.DataFrame(
            [[
                nitrogen,
                phosphorus,
                potassium,
                temperature,
                humidity,
                ph,
                rainfall
            ]],
            columns=[
                "N",
                "P",
                "K",
                "temperature",
                "humidity",
                "ph",
                "rainfall"
            ]
        )

        try:

            prediction = model.predict(input_data)[0]

            st.markdown("---")
            st.success(
                f"Recommended Crop: {str(prediction).title()}"
            )

            if hasattr(model, "predict_proba"):

                probabilities = model.predict_proba(input_data)[0]
                crop_names = model.classes_

                result_df = pd.DataFrame({
                    "Crop": crop_names,
                    "Probability": probabilities
                })

                result_df = result_df.sort_values(
                    by="Probability",
                    ascending=False
                ).head(3)

                result_df["Probability (%)"] = (
                    result_df["Probability"] * 100
                ).round(2)

                st.markdown("### 🏆 Top 3 Crop Recommendations")

                result_col1, result_col2, result_col3 = st.columns(3)

                result_columns = [
                    result_col1,
                    result_col2,
                    result_col3
                ]

                for index, (_, row) in enumerate(
                    result_df.iterrows()
                ):

                    with result_columns[index]:

                        st.markdown(f"""
                        <div class="metric-card">
                            <p>Rank {index + 1}</p>
                            <h2>{str(row['Crop']).title()}</h2>
                            <p>{row['Probability (%)']}% probability</p>
                        </div>
                        """, unsafe_allow_html=True)

                chart = px.bar(
                    result_df,
                    x="Crop",
                    y="Probability (%)",
                    color="Crop",
                    text="Probability (%)",
                    title="Top 3 Crop Prediction Probability"
                )

                chart.update_layout(
                    height=280,
                    showlegend=False,
                    margin=dict(l=15, r=15, t=45, b=15)
                )

                chart.update_traces(
                    textposition="outside"
                )

                st.plotly_chart(
                    chart,
                    use_container_width=True
                )

            else:

                st.info(
                    "This model does not provide prediction probabilities."
                )

            st.warning(
                "Important: Model predictions are estimates based on "
                "training data. Check soil test results, local climate, "
                "season and agricultural expert advice before planting."
            )

        except Exception as error:
            st.error(f"Prediction error: {error}")


# ---------------- CROP LIBRARY DATA ----------------

CROP_LIBRARY = [

    ("Rice", "Cereal", "Kharif", "Important staple crop requiring suitable water management."),
    ("Wheat", "Cereal", "Rabi", "Major winter cereal crop."),
    ("Maize", "Cereal", "Kharif/Rabi", "Used for food, feed and industrial purposes."),
    ("Jowar", "Millet", "Kharif/Rabi", "Drought-tolerant millet crop."),
    ("Bajra", "Millet", "Kharif", "Suitable for many dryland farming areas."),
    ("Ragi", "Millet", "Kharif", "Nutritious millet crop."),
    ("Barley", "Cereal", "Rabi", "Used for food and malt production."),
    ("Oats", "Cereal", "Rabi", "Used as food and fodder."),
    ("Sorghum", "Millet", "Kharif/Rabi", "Commonly grown in semi-arid regions."),
    ("Foxtail Millet", "Millet", "Kharif", "Short-duration millet crop."),
    ("Little Millet", "Millet", "Kharif", "Traditional small millet."),
    ("Kodo Millet", "Millet", "Kharif", "Hardy millet crop."),
    ("Barnyard Millet", "Millet", "Kharif", "Short-duration millet crop."),
    ("Proso Millet", "Millet", "Kharif", "Small-seeded millet crop."),

    ("Chickpea", "Pulse", "Rabi", "Important protein-rich pulse crop."),
    ("Pigeon Pea", "Pulse", "Kharif", "Commonly known as tur or arhar."),
    ("Green Gram", "Pulse", "Kharif/Summer", "Also called mung bean."),
    ("Black Gram", "Pulse", "Kharif", "Also called urad."),
    ("Lentil", "Pulse", "Rabi", "Protein-rich winter pulse."),
    ("Kidney Bean", "Pulse", "Kharif", "Commonly known as rajma."),
    ("Cowpea", "Pulse", "Kharif", "Used as food and fodder."),
    ("Horse Gram", "Pulse", "Rabi", "Hardy pulse crop."),
    ("Moth Bean", "Pulse", "Kharif", "Suitable for dry regions."),
    ("Field Pea", "Pulse", "Rabi", "Used as a pulse and vegetable."),
    ("Soybean", "Oilseed", "Kharif", "Important oilseed and protein crop."),
    ("Groundnut", "Oilseed", "Kharif", "Major edible oilseed crop."),
    ("Mustard", "Oilseed", "Rabi", "Important winter oilseed."),
    ("Sunflower", "Oilseed", "Kharif/Rabi", "Oilseed crop grown in several seasons."),
    ("Sesame", "Oilseed", "Kharif", "Also called til."),
    ("Castor", "Oilseed", "Kharif", "Grown for industrial oil."),
    ("Linseed", "Oilseed", "Rabi", "Also known as flaxseed."),
    ("Safflower", "Oilseed", "Rabi", "Suitable for some dryland areas."),
    ("Niger Seed", "Oilseed", "Kharif", "Traditional oilseed crop."),
    ("Coconut", "Plantation", "Perennial", "Important plantation crop."),
    ("Cotton", "Cash Crop", "Kharif", "Major fibre crop."),
    ("Sugarcane", "Cash Crop", "Annual", "Long-duration commercial crop."),
    ("Jute", "Fibre", "Kharif", "Natural fibre crop."),
    ("Tobacco", "Cash Crop", "Seasonal", "Commercial crop with regulated cultivation."),
    ("Coffee", "Plantation", "Perennial", "Important beverage plantation crop."),
    ("Tea", "Plantation", "Perennial", "Major beverage plantation crop."),
    ("Rubber", "Plantation", "Perennial", "Grown for natural rubber."),
    ("Arecanut", "Plantation", "Perennial", "Important plantation crop."),
    ("Cashew", "Plantation", "Perennial", "Tree crop grown for nuts."),
    ("Black Pepper", "Spice", "Perennial", "Important spice crop."),
    ("Cardamom", "Spice", "Perennial", "A valuable spice crop."),
    ("Turmeric", "Spice", "Kharif", "Important rhizome spice."),
    ("Ginger", "Spice", "Kharif", "Rhizome crop used as spice."),
    ("Chilli", "Spice", "Seasonal", "Used as a spice and vegetable."),
    ("Coriander", "Spice", "Rabi", "Used for leaves and seeds."),
    ("Cumin", "Spice", "Rabi", "Important seed spice."),
    ("Fennel", "Spice", "Rabi", "Aromatic seed spice."),
    ("Fenugreek", "Spice", "Rabi", "Used as a leafy vegetable and spice."),
    ("Garlic", "Spice", "Rabi", "Bulb crop used in cooking."),
    ("Onion", "Vegetable", "Rabi/Kharif", "Important commercial vegetable."),
    ("Potato", "Vegetable", "Rabi", "Major tuber crop."),
    ("Tomato", "Vegetable", "Multiple seasons", "Important fruit vegetable."),
    ("Brinjal", "Vegetable", "Multiple seasons", "Also called eggplant."),
    ("Okra", "Vegetable", "Kharif/Summer", "Also called bhindi."),
    ("Cauliflower", "Vegetable", "Rabi", "Cool-season vegetable."),
    ("Cabbage", "Vegetable", "Rabi", "Leafy vegetable crop."),
    ("Carrot", "Vegetable", "Rabi", "Root vegetable."),
    ("Radish", "Vegetable", "Rabi", "Fast-growing root vegetable."),
    ("Beetroot", "Vegetable", "Rabi", "Root vegetable."),
    ("Spinach", "Vegetable", "Cool season", "Leafy green vegetable."),
    ("Amaranth", "Vegetable", "Multiple seasons", "Leafy vegetable."),
    ("Bottle Gourd", "Vegetable", "Summer/Kharif", "Creeper vegetable."),
    ("Bitter Gourd", "Vegetable", "Summer/Kharif", "Popular vegetable creeper."),
    ("Ridge Gourd", "Vegetable", "Summer/Kharif", "Warm-season vegetable."),
    ("Sponge Gourd", "Vegetable", "Summer/Kharif", "Warm-season vegetable."),
    ("Pumpkin", "Vegetable", "Multiple seasons", "Creeper vegetable."),
    ("Cucumber", "Vegetable", "Summer", "Popular salad vegetable."),
    ("Watermelon", "Fruit", "Summer", "Warm-season fruit crop."),
    ("Muskmelon", "Fruit", "Summer", "Sweet summer fruit."),
    ("Mango", "Fruit", "Perennial", "Major tropical fruit crop."),
    ("Banana", "Fruit", "Perennial", "Important tropical fruit crop."),
    ("Papaya", "Fruit", "Perennial", "Fast-growing tropical fruit."),
    ("Guava", "Fruit", "Perennial", "Adaptable fruit tree."),
    ("Pomegranate", "Fruit", "Perennial", "Commercial fruit crop."),
    ("Grapes", "Fruit", "Perennial", "Important commercial fruit crop."),
    ("Orange", "Fruit", "Perennial", "Citrus fruit crop."),
    ("Sweet Lime", "Fruit", "Perennial", "Also called mosambi."),
    ("Lemon", "Fruit", "Perennial", "Citrus fruit crop."),
    ("Apple", "Fruit", "Perennial", "Temperate fruit crop."),
    ("Pear", "Fruit", "Perennial", "Temperate fruit crop."),
    ("Peach", "Fruit", "Perennial", "Stone fruit crop."),
    ("Plum", "Fruit", "Perennial", "Stone fruit crop."),
    ("Strawberry", "Fruit", "Seasonal", "Commercial soft fruit crop."),
    ("Pineapple", "Fruit", "Perennial", "Tropical fruit crop."),
    ("Jackfruit", "Fruit", "Perennial", "Large tropical fruit."),
    ("Litchi", "Fruit", "Perennial", "Subtropical fruit crop."),
    ("Amla", "Fruit", "Perennial", "Also known as Indian gooseberry."),
    ("Ber", "Fruit", "Perennial", "Hardy fruit tree."),
    ("Custard Apple", "Fruit", "Perennial", "Also called sitaphal."),
    ("Dragon Fruit", "Fruit", "Perennial", "Climbing cactus fruit crop."),
    ("Avocado", "Fruit", "Perennial", "Tree fruit crop."),
    ("Coconut", "Plantation", "Perennial", "Tropical plantation crop."),
    ("Moringa", "Vegetable", "Perennial", "Also known as drumstick."),
    ("Drumstick", "Vegetable", "Perennial", "Valued for pods and leaves."),
    ("Sweet Potato", "Vegetable", "Multiple seasons", "Root and tuber crop."),
    ("Cassava", "Vegetable", "Perennial", "Also known as tapioca."),
    ("Colocasia", "Vegetable", "Kharif", "Tuber crop also called arbi."),
    ("Yam", "Vegetable", "Kharif", "Tuber crop."),
    ("Tapioca", "Vegetable", "Perennial", "Starchy root crop."),
    ("Stevia", "Medicinal", "Perennial", "Leaves contain natural sweet compounds."),
    ("Aloe Vera", "Medicinal", "Perennial", "Succulent plant used in several products."),
    ("Ashwagandha", "Medicinal", "Rabi", "Medicinal plant crop."),
    ("Tulsi", "Medicinal", "Perennial", "Aromatic medicinal herb."),
    ("Lemongrass", "Aromatic", "Perennial", "Aromatic grass crop."),
    ("Vetiver", "Aromatic", "Perennial", "Aromatic grass with valuable roots."),
    ("Isabgol", "Medicinal", "Rabi", "Seed husk crop."),
    ("Senna", "Medicinal", "Seasonal", "Medicinal plant crop."),
    ("Safed Musli", "Medicinal", "Seasonal", "Medicinal root crop."),
    ("Chamomile", "Medicinal", "Rabi", "Aromatic herb."),
    ("Rose", "Flower", "Multiple seasons", "Commercial flower crop."),
    ("Marigold", "Flower", "Multiple seasons", "Popular flower crop."),
    ("Jasmine", "Flower", "Perennial", "Aromatic flower crop."),
    ("Chrysanthemum", "Flower", "Seasonal", "Commercial ornamental flower."),
    ("Tuberose", "Flower", "Perennial", "Fragrant flower crop."),
    ("Gerbera", "Flower", "Protected cultivation", "Commercial cut flower."),
    ("Gladiolus", "Flower", "Seasonal", "Popular ornamental flower."),
    ("Sunflower", "Flower", "Kharif/Rabi", "Grown for seeds and ornamental use.")
]


# ---------------- CROP LIBRARY PAGE ----------------

def show_crop_library():

    st.markdown(
        '<div class="section-heading">🌱 Indian Crop Library</div>',
        unsafe_allow_html=True
    )

    crop_df = pd.DataFrame(
        CROP_LIBRARY,
        columns=[
            "Crop",
            "Category",
            "Season",
            "Description"
        ]
    ).drop_duplicates(subset=["Crop"])

    st.write(
        f"Explore information about {len(crop_df)} different crops."
    )

    search_col, category_col = st.columns([2, 1])

    with search_col:
        search_text = st.text_input(
            "🔍 Search crop",
            placeholder="Example: Wheat, Mango, Cotton..."
        )

    with category_col:
        categories = ["All"] + sorted(
            crop_df["Category"].unique().tolist()
        )

        selected_category = st.selectbox(
            "Select Category",
            categories
        )

    filtered_df = crop_df.copy()

    if search_text:
        filtered_df = filtered_df[
            filtered_df["Crop"].str.contains(
                search_text,
                case=False,
                na=False
            )
        ]

    if selected_category != "All":
        filtered_df = filtered_df[
            filtered_df["Category"] == selected_category
        ]

    st.markdown("---")

    if filtered_df.empty:
        st.warning("No matching crops found.")

    else:

        st.caption(
            f"Showing {len(filtered_df)} crop entries"
        )

        for start in range(0, len(filtered_df), 3):

            row_data = filtered_df.iloc[start:start + 3]
            columns = st.columns(3)

            for index, (_, crop) in enumerate(row_data.iterrows()):

                with columns[index]:

                    st.markdown(f"""
                    <div class="feature-card">
                        <h3>🌿 {crop['Crop']}</h3>
                        <p><b>Category:</b> {crop['Category']}</p>
                        <p><b>Season:</b> {crop['Season']}</p>
                        <p>{crop['Description']}</p>
                    </div>
                    """, unsafe_allow_html=True)

    st.info(
        "Crop seasons and suitability vary by state, district, "
        "soil and irrigation. Confirm local recommendations "
        "before cultivation."
    )


# ---------------- WEATHER DASHBOARD ----------------

def show_weather():

    st.markdown(
        '<div class="section-heading">🌦️ Farming Weather Dashboard</div>',
        unsafe_allow_html=True
    )

    st.warning(
        "Demo mode: This dashboard does not fetch live weather data. "
        "Enter observed values or use the sample values for demonstration."
    )

    st.markdown("### 📍 Location")

    city = st.text_input(
        "Enter Village / City",
        value=st.session_state.weather_city
    )

    st.session_state.weather_city = city

    st.markdown("### 🌤️ Weather Details")

    with st.form("weather_form"):

        col1, col2, col3 = st.columns(3)

        with col1:

            temperature = st.number_input(
                "Temperature (°C)",
                min_value=-10.0,
                max_value=60.0,
                value=30.0,
                step=0.5
            )

            feels_like = st.number_input(
                "Feels Like (°C)",
                min_value=-10.0,
                max_value=65.0,
                value=32.0,
                step=0.5
            )

            humidity = st.slider(
                "Humidity (%)",
                0,
                100,
                65
            )

        with col2:

            rainfall = st.number_input(
                "Rainfall (mm)",
                min_value=0.0,
                max_value=500.0,
                value=5.0,
                step=1.0
            )

            wind_speed = st.number_input(
                "Wind Speed (km/h)",
                min_value=0.0,
                max_value=200.0,
                value=10.0,
                step=1.0
            )

            uv_index = st.slider(
                "UV Index",
                0,
                11,
                5
            )

        with col3:

            weather_condition = st.selectbox(
                "Weather Condition",
                [
                    "Sunny",
                    "Partly Cloudy",
                    "Cloudy",
                    "Rainy",
                    "Thunderstorm",
                    "Foggy"
                ]
            )

            sunrise = st.time_input(
                "Sunrise",
                value=datetime.strptime(
                    "06:15",
                    "%H:%M"
                ).time()
            )

            sunset = st.time_input(
                "Sunset",
                value=datetime.strptime(
                    "18:30",
                    "%H:%M"
                ).time()
            )

        weather_submit = st.form_submit_button(
            "Update Weather Dashboard",
            type="primary",
            use_container_width=True
        )

    if weather_submit:

        st.session_state.weather_values = {
            "city": city,
            "temperature": temperature,
            "feels_like": feels_like,
            "humidity": humidity,
            "rainfall": rainfall,
            "wind_speed": wind_speed,
            "uv_index": uv_index,
            "condition": weather_condition,
            "sunrise": sunrise.strftime("%H:%M"),
            "sunset": sunset.strftime("%H:%M")
        }

    weather = st.session_state.get(
        "weather_values",
        {
            "city": city,
            "temperature": 30.0,
            "feels_like": 32.0,
            "humidity": 65,
            "rainfall": 5.0,
            "wind_speed": 10.0,
            "uv_index": 5,
            "condition": "Partly Cloudy",
            "sunrise": "06:15",
            "sunset": "18:30"
        }
    )

    st.markdown("---")
    st.markdown(
        f"### 📍 Weather Summary — {weather['city']}"
    )

    weather_col1, weather_col2, weather_col3 = st.columns(3)

    with weather_col1:
        st.metric(
            "🌡️ Temperature",
            f"{weather['temperature']} °C",
            f"Feels like {weather['feels_like']} °C"
        )

    with weather_col2:
        st.metric(
            "💧 Humidity",
            f"{weather['humidity']}%"
        )

    with weather_col3:
        st.metric(
            "🌧️ Rainfall",
            f"{weather['rainfall']} mm"
        )

    weather_col4, weather_col5, weather_col6 = st.columns(3)

    with weather_col4:
        st.metric(
            "💨 Wind Speed",
            f"{weather['wind_speed']} km/h"
        )

    with weather_col5:
        st.metric(
            "☀️ UV Index",
            weather["uv_index"]
        )

    with weather_col6:
        st.metric(
            "🌤️ Condition",
            weather["condition"]
        )

    st.markdown("### 🌅 Sun Information")

    sun_col1, sun_col2 = st.columns(2)

    with sun_col1:
        st.info(f"🌄 Sunrise: {weather['sunrise']}")

    with sun_col2:
        st.info(f"🌇 Sunset: {weather['sunset']}")

    st.markdown("### 📅 Sample 7-Day Forecast")

    forecast_conditions = [
        "Sunny",
        "Partly Cloudy",
        "Cloudy",
        "Rainy",
        "Sunny",
        "Partly Cloudy",
        "Cloudy"
    ]

    forecast_rows = []

    for day_index in range(7):

        forecast_date = date.today() + timedelta(
            days=day_index
        )

        forecast_rows.append({
            "Date": forecast_date.strftime("%d %b"),
            "Day": forecast_date.strftime("%A"),
            "Condition": forecast_conditions[day_index],
            "Temperature (°C)": round(
                weather["temperature"] + random.uniform(-2, 2),
                1
            ),
            "Humidity (%)": max(
                0,
                min(
                    100,
                    int(weather["humidity"] + random.randint(-8, 8))
                )
            ),
            "Rainfall (mm)": round(
                max(
                    0,
                    weather["rainfall"] + random.uniform(-3, 3)
                ),
                1
            )
        })

    forecast_df = pd.DataFrame(forecast_rows)

    st.dataframe(
        forecast_df,
        use_container_width=True,
        hide_index=True
    )

    st.caption(
        "The 7-day forecast above is randomly generated sample data, "
        "not a real forecast."
    )

    st.markdown("### 🚜 Farming Tips")

    if weather["rainfall"] > 20:
        st.info(
            "Rainfall is high in the entered data. Check field drainage "
            "and avoid unnecessary irrigation."
        )

    elif weather["temperature"] > 35:
        st.info(
            "High temperature entered. Monitor crop water requirements "
            "and avoid irrigation during the hottest part of the day."
        )

    elif weather["humidity"] > 80:
        st.info(
            "High humidity entered. Monitor crops for fungal diseases "
            "and maintain suitable field ventilation."
        )

    else:
        st.success(
            "Continue monitoring soil moisture and local weather "
            "before scheduling irrigation."
        )

# MANDI, COMPARISON, FERTILIZER, ASSISTANT,
# CART, TRANSACTIONS AND FINAL NAVIGATION
# ============================================================


# ---------------- MANDI PRICE PAGE ----------------

def show_mandi_prices():

    st.markdown(
        '<div class="section-heading">📈 Indian Mandi Prices</div>',
        unsafe_allow_html=True
    )

    st.info(
        "Database prices are saved records. Sample prices are "
        "simulated for demonstration and are not official live mandi prices."
    )

    mandi_df = get_market_data()

    st.markdown("### ➕ Add Mandi Price Record")

    with st.expander("Add New Market Price"):

        with st.form("add_mandi_price_form"):

            col1, col2 = st.columns(2)

            with col1:
                crop_name = st.text_input(
                    "Crop Name",
                    placeholder="Example: Wheat"
                )

                market_name = st.text_input(
                    "Market Name",
                    placeholder="Example: Nashik"
                )

                state_name = st.text_input(
                    "State",
                    value="Maharashtra"
                )

            with col2:
                price = st.number_input(
                    "Price (₹ per quintal)",
                    min_value=1.0,
                    value=2500.0,
                    step=50.0
                )

                price_date = st.date_input(
                    "Price Date",
                    value=date.today()
                )

            save_price = st.form_submit_button(
                "Save Market Price",
                type="primary",
                use_container_width=True
            )

        if save_price:

            if not crop_name.strip() or not market_name.strip():
                st.error("Please enter crop and market name.")

            else:

                save_market_price(
                    crop_name.strip(),
                    market_name.strip(),
                    price,
                    price_date.isoformat(),
                    state_name.strip(),
                    "User Entered"
                )

                st.success("Market price saved successfully!")
                st.rerun()

    st.markdown("---")
    st.markdown("### 📋 Saved Mandi Records")

    mandi_df = get_market_data()

    if not mandi_df.empty:

        filter_col1, filter_col2 = st.columns(2)

        with filter_col1:
            crop_options = ["All"] + sorted(
                mandi_df["crop"].dropna().unique().tolist()
            )

            selected_crop = st.selectbox(
                "Filter by Crop",
                crop_options,
                key="mandi_crop_filter"
            )

        with filter_col2:
            market_options = ["All"] + sorted(
                mandi_df["market"].dropna().unique().tolist()
            )

            selected_market = st.selectbox(
                "Filter by Market",
                market_options,
                key="mandi_market_filter"
            )

        filtered_mandi = mandi_df.copy()

        if selected_crop != "All":
            filtered_mandi = filtered_mandi[
                filtered_mandi["crop"] == selected_crop
            ]

        if selected_market != "All":
            filtered_mandi = filtered_mandi[
                filtered_mandi["market"] == selected_market
            ]

        st.dataframe(
            filtered_mandi,
            use_container_width=True,
            hide_index=True
        )

        if not filtered_mandi.empty:

            st.markdown("### 📊 Saved Price Overview")

            chart_data = (
                filtered_mandi
                .groupby("crop", as_index=False)["price"]
                .mean()
                .sort_values("price", ascending=False)
            )

            chart = px.bar(
                chart_data,
                x="crop",
                y="price",
                title="Average Saved Price by Crop",
                labels={
                    "crop": "Crop",
                    "price": "Price (₹ per quintal)"
                }
            )

            chart.update_layout(
                height=230,
                margin=dict(l=10, r=10, t=40, b=10)
            )

            st.plotly_chart(
                chart,
                use_container_width=True
            )

    else:
        st.warning(
            "No saved mandi records found. Add your first price record above."
        )

    # Demonstration price list
    st.markdown("---")
    st.markdown("### 🌾 Sample Indian Market Price List")

    sample_crops = [
        "Wheat", "Rice", "Maize", "Soybean", "Onion",
        "Potato", "Tomato", "Cotton", "Groundnut", "Chickpea",
        "Pigeon Pea", "Green Gram", "Black Gram", "Mustard",
        "Bajra", "Jowar", "Sugarcane", "Garlic", "Turmeric",
        "Chilli", "Grapes", "Pomegranate", "Banana", "Orange",
        "Cabbage", "Cauliflower", "Brinjal", "Okra", "Sesame",
        "Sunflower"
    ]

    sample_markets = [
        "Nashik", "Pune", "Mumbai", "Nagpur", "Kolhapur",
        "Ahmednagar", "Solapur", "Sangli", "Jalgaon", "Latur",
        "Amravati", "Akola", "Satara", "Dhule", "Nanded"
    ]

    sample_price_rows = []

    for crop in sample_crops:
        for market in sample_markets:
            sample_price_rows.append({
                "Crop": crop,
                "Market": market,
                "Sample Price (₹/quintal)": random.randint(1200, 6500),
                "Data Type": "Simulated Demo"
            })

    sample_df = pd.DataFrame(sample_price_rows)

    sample_search = st.text_input(
        "Search sample crop or market",
        key="sample_mandi_search"
    )

    if sample_search:
        sample_df = sample_df[
            sample_df["Crop"].str.contains(
                sample_search,
                case=False
            )
            |
            sample_df["Market"].str.contains(
                sample_search,
                case=False
            )
        ]

    st.dataframe(
        sample_df,
        use_container_width=True,
        hide_index=True
    )

    st.caption(
        "All sample prices are randomly generated demonstration values. "
        "They must not be used for actual buying or selling decisions."
    )


# ---------------- MARKET COMPARISON ----------------

def show_market_comparison():

    st.markdown(
        '<div class="section-heading">📊 Market Comparison</div>',
        unsafe_allow_html=True
    )

    st.write(
        "Compare saved crop prices across different markets."
    )

    mandi_df = get_market_data()

    if mandi_df.empty:
        st.warning(
            "No saved market data available. Add records in Mandi Prices first."
        )
        return

    crop_list = sorted(
        mandi_df["crop"].dropna().unique().tolist()
    )

    selected_crop = st.selectbox(
        "Select Crop",
        crop_list,
        key="comparison_crop"
    )

    comparison_df = mandi_df[
        mandi_df["crop"] == selected_crop
    ].copy()

    if comparison_df.empty:
        st.warning("No comparison data available.")
        return

    comparison_df["price"] = pd.to_numeric(
        comparison_df["price"],
        errors="coerce"
    )

    comparison_df = comparison_df.dropna(
        subset=["price"]
    )

    if comparison_df.empty:
        st.warning("No valid prices found.")
        return

    comparison_df = (
        comparison_df
        .groupby("market", as_index=False)["price"]
        .mean()
        .sort_values("price", ascending=False)
    )

    highest = comparison_df.iloc[0]
    lowest = comparison_df.iloc[-1]

    col1, col2, col3 = st.columns(3)

    with col1:
        st.metric(
            "Highest Saved Price",
            f"₹{highest['price']:,.0f}",
            highest["market"]
        )

    with col2:
        st.metric(
            "Lowest Saved Price",
            f"₹{lowest['price']:,.0f}",
            lowest["market"]
        )

    with col3:
        difference = highest["price"] - lowest["price"]

        st.metric(
            "Price Difference",
            f"₹{difference:,.0f}"
        )

    st.markdown("### 📊 Market-wise Price Comparison")

    chart = px.bar(
        comparison_df,
        x="market",
        y="price",
        color="market",
        text_auto=".0f",
        title=f"{selected_crop} — Saved Market Prices",
        labels={
            "market": "Market",
            "price": "Price (₹ per quintal)"
        }
    )

    chart.update_layout(
        height=280,
        showlegend=False,
        margin=dict(l=10, r=10, t=45, b=10)
    )

    st.plotly_chart(
        chart,
        use_container_width=True
    )

    st.dataframe(
        comparison_df.rename(columns={
            "market": "Market",
            "price": "Average Price (₹/quintal)"
        }),
        use_container_width=True,
        hide_index=True
    )

    st.caption(
        "Comparison uses only saved database records. "
        "It does not include transport costs, quality differences "
        "or other selling expenses."
    )


# ---------------- FERTILIZER RECOMMENDATION ----------------

def show_fertilizer_guide():

    st.markdown(
        '<div class="section-heading">🧪 Fertilizer Recommendation Guide</div>',
        unsafe_allow_html=True
    )

    st.write(
        "Understand NPK nutrients and basic soil nutrient guidance."
    )

    st.info(
        "This is an educational guide, not a precise fertilizer dosage calculator. "
        "Actual fertilizer quantity should be based on soil testing, crop stage "
        "and local agricultural recommendations."
    )

    col1, col2, col3 = st.columns(3)

    with col1:
        st.markdown("""
        <div class="feature-card">
            <h3>🟢 Nitrogen (N)</h3>
            <p>Supports leaf growth and green plant development.</p>
            <p><b>Common source:</b> Urea</p>
        </div>
        """, unsafe_allow_html=True)

    with col2:
        st.markdown("""
        <div class="feature-card">
            <h3>🟠 Phosphorus (P)</h3>
            <p>Supports root development and energy transfer.</p>
            <p><b>Common source:</b> DAP</p>
        </div>
        """, unsafe_allow_html=True)

    with col3:
        st.markdown("""
        <div class="feature-card">
            <h3>🔵 Potassium (K)</h3>
            <p>Supports water regulation and plant strength.</p>
            <p><b>Common source:</b> MOP</p>
        </div>
        """, unsafe_allow_html=True)

    st.markdown("### Enter Soil Nutrient Values")

    with st.form("fertilizer_form"):

        col1, col2 = st.columns(2)

        with col1:

            soil_n = st.number_input(
                "Nitrogen (N)",
                min_value=0.0,
                max_value=300.0,
                value=50.0
            )

            soil_p = st.number_input(
                "Phosphorus (P)",
                min_value=0.0,
                max_value=300.0,
                value=50.0
            )

        with col2:

            soil_k = st.number_input(
                "Potassium (K)",
                min_value=0.0,
                max_value=300.0,
                value=50.0
            )

            crop_stage = st.selectbox(
                "Crop Growth Stage",
                [
                    "Before Sowing",
                    "Early Growth",
                    "Vegetative Stage",
                    "Flowering Stage",
                    "Fruiting / Grain Filling"
                ]
            )

        fertilizer_submit = st.form_submit_button(
            "Analyze Nutrient Levels",
            type="primary",
            use_container_width=True
        )

    if fertilizer_submit:

        st.markdown("### 🌿 Nutrient Analysis")

        nutrient_data = pd.DataFrame({
            "Nutrient": [
                "Nitrogen",
                "Phosphorus",
                "Potassium"
            ],
            "Entered Value": [
                soil_n,
                soil_p,
                soil_k
            ]
        })

        st.dataframe(
            nutrient_data,
            use_container_width=True,
            hide_index=True
        )

        # These are simple educational screening bands,
        # not official soil-test classifications.
        screening_values = [
            ("Nitrogen", soil_n),
            ("Phosphorus", soil_p),
            ("Potassium", soil_k)
        ]

        for nutrient, value in screening_values:

            if value < 30:
                st.warning(
                    f"{nutrient}: Entered value is relatively low "
                    "under this simple screening rule."
                )

            elif value <= 80:
                st.info(
                    f"{nutrient}: Entered value is in the middle "
                    "screening band."
                )

            else:
                st.success(
                    f"{nutrient}: Entered value is in the higher "
                    "screening band."
                )

        st.write(f"**Selected growth stage:** {crop_stage}")

        st.warning(
            "Do not apply fertilizer based only on these screening bands. "
            "Soil-test units, laboratory reference ranges, crop type and "
            "field conditions matter. Consult a soil testing laboratory "
            "or local agriculture officer for an application plan."
        )


# ---------------- FARMING ASSISTANT ----------------

def show_farming_assistant():

    st.markdown(
        '<div class="section-heading">🤖 AgroMaxx Farming Assistant</div>',
        unsafe_allow_html=True
    )

    st.write(
        "Ask basic questions about crops, soil, mandi, weather and farming."
    )

    st.info(
        "This is an offline, keyword-based assistant. "
        "It does not connect to an external AI service."
    )

    if "assistant_messages" not in st.session_state:
        st.session_state.assistant_messages = [
            {
                "role": "assistant",
                "content": (
                    "Namaste! 🌱 I am AgroMaxx Farming Assistant. "
                    "Ask me about crop recommendations, soil nutrients, "
                    "fertilizers, mandi prices or weather."
                )
            }
        ]

    for message in st.session_state.assistant_messages:

        with st.chat_message(message["role"]):
            st.markdown(message["content"])

    user_question = st.chat_input(
        "Ask your farming question..."
    )

    if user_question:

        st.session_state.assistant_messages.append({
            "role": "user",
            "content": user_question
        })

        question = user_question.lower()

        if any(word in question for word in [
            "hello", "hi", "namaste", "नमस्कार"
        ]):

            answer = (
                "Namaste! 🌱 Welcome to AgroMaxx. "
                "How can I help you with farming today?"
            )

        elif any(word in question for word in [
            "crop", "recommend", "which crop", "पीक"
        ]):

            answer = (
                "For crop recommendations, open the Crop Recommendation "
                "page and enter N, P, K, temperature, humidity, soil pH "
                "and rainfall. The ML model will suggest suitable crops."
            )

        elif any(word in question for word in [
            "fertilizer", "urea", "dap", "npk", "खत"
        ]):

            answer = (
                "Nitrogen supports leaf growth, phosphorus supports root "
                "development and potassium supports plant water regulation. "
                "Use a soil test before deciding fertilizer quantity. "
                "Open Fertilizer Guide for more information."
            )

        elif any(word in question for word in [
            "mandi", "market", "price", "भाव"
        ]):

            answer = (
                "Open Mandi Prices to see saved market records and sample "
                "demonstration prices. Sample values are simulated, not "
                "official live prices."
            )

        elif any(word in question for word in [
            "weather", "rain", "temperature", "पाऊस", "हवामान"
        ]):

            answer = (
                "Open Weather Dashboard to enter temperature, humidity, "
                "rainfall, wind speed and other weather observations. "
                "The current dashboard is in demo mode and does not "
                "fetch live weather."
            )

        elif any(word in question for word in [
            "soil", "ph", "nitrogen", "phosphorus", "potassium", "माती"
        ]):

            answer = (
                "Soil pH and NPK nutrient levels affect crop growth. "
                "Get a soil test and use its recommended reference ranges "
                "before choosing fertilizers or crops."
            )

        elif any(word in question for word in [
            "library", "crop list", "crops"
        ]):

            answer = (
                "Open Crop Library to explore Indian cereals, pulses, "
                "oilseeds, vegetables, fruits, spices, plantation crops "
                "and medicinal plants."
            )

        elif any(word in question for word in [
            "cart", "transaction", "buy", "purchase"
        ]):

            answer = (
                "Open Cart & Transactions to add items, calculate totals "
                "and save a transaction record. It does not process "
                "real payments."
            )

        else:

            answer = (
                "I can help with basic questions about crop recommendations, "
                "soil nutrients, fertilizer guidance, mandi prices, weather "
                "and crop information. Try asking about one of these topics."
            )

        st.session_state.assistant_messages.append({
            "role": "assistant",
            "content": answer
        })

        st.rerun()

    if st.button(
        "Clear Chat",
        key="clear_assistant_chat"
    ):

        st.session_state.assistant_messages = []
        st.rerun()


# ---------------- CART AND TRANSACTIONS ----------------

def show_cart_transactions():

    st.markdown(
        '<div class="section-heading">🛒 AgroMaxx Cart & Transactions</div>',
        unsafe_allow_html=True
    )

    st.info(
        "This is a local transaction record feature. "
        "It does not collect payments or connect to a payment gateway."
    )

    st.markdown("### ➕ Add Item to Cart")

    with st.form("cart_add_form"):

        item_name = st.text_input(
            "Item Name",
            placeholder="Example: Wheat Seeds"
        )

        col1, col2 = st.columns(2)

        with col1:
            quantity = st.number_input(
                "Quantity",
                min_value=0.1,
                max_value=100000.0,
                value=1.0,
                step=1.0
            )

        with col2:
            unit_price = st.number_input(
                "Price per Unit (₹)",
                min_value=0.0,
                max_value=10000000.0,
                value=100.0,
                step=10.0
            )

        add_to_cart = st.form_submit_button(
            "Add to Cart",
            type="primary",
            use_container_width=True
        )

    if add_to_cart:

        if not item_name.strip():
            st.error("Please enter item name.")

        else:

            st.session_state.cart.append({
                "item_name": item_name.strip(),
                "quantity": float(quantity),
                "unit_price": float(unit_price),
                "total": float(quantity) * float(unit_price)
            })

            st.success("Item added to cart!")

    st.markdown("---")
    st.markdown("### 🧺 Your Cart")

    if st.session_state.cart:

        cart_df = pd.DataFrame(
            st.session_state.cart
        )

        st.dataframe(
            cart_df.rename(columns={
                "item_name": "Item",
                "quantity": "Quantity",
                "unit_price": "Unit Price (₹)",
                "total": "Total (₹)"
            }),
            use_container_width=True,
            hide_index=True
        )

        grand_total = sum(
            item["total"]
            for item in st.session_state.cart
        )

        st.metric(
            "Grand Total",
            f"₹{grand_total:,.2f}"
        )

        checkout_col, clear_col = st.columns(2)

        with checkout_col:

            if st.button(
                "✅ Complete Transaction",
                type="primary",
                use_container_width=True
            ):

                for item in st.session_state.cart:

                    save_transaction(
                        st.session_state.username,
                        item["item_name"],
                        item["quantity"],
                        item["unit_price"]
                    )

                st.session_state.cart = []

                st.success(
                    "Transaction records saved successfully!"
                )

                st.rerun()

        with clear_col:

            if st.button(
                "🗑️ Clear Cart",
                use_container_width=True
            ):

                st.session_state.cart = []
                st.rerun()

    else:
        st.info("Your cart is currently empty.")

    st.markdown("---")
    st.markdown("### 📜 My Transaction History")

    transaction_df = get_user_transactions(
        st.session_state.username
    )

    if transaction_df.empty:

        st.info("No transactions recorded yet.")

    else:

        st.dataframe(
            transaction_df,
            use_container_width=True,
            hide_index=True
        )

        total_spent = transaction_df["total_amount"].sum()

        st.metric(
            "Total Recorded Transactions",
            len(transaction_df)
        )

        st.metric(
            "Total Recorded Amount",
            f"₹{total_spent:,.2f}"
        )


# ---------------- ADMIN DASHBOARD ----------------

def show_admin_dashboard():

    st.markdown(
        '<div class="section-heading">🛡️ Admin Dashboard</div>',
        unsafe_allow_html=True
    )

    st.success("You are logged in as AgroMaxx Administrator.")

    conn = get_db_connection()

    users_df = pd.read_sql_query("""
        SELECT id, username, created_at
        FROM users
        ORDER BY id DESC
    """, conn)

    transactions_df = pd.read_sql_query("""
        SELECT *
        FROM transactions
        ORDER BY id DESC
    """, conn)

    conn.close()

    col1, col2, col3 = st.columns(3)

    with col1:
        st.metric("Registered Users", len(users_df))

    with col2:
        st.metric("Transactions", len(transactions_df))

    with col3:
        total_value = (
            transactions_df["total_amount"].sum()
            if not transactions_df.empty
            else 0
        )

        st.metric(
            "Recorded Transaction Value",
            f"₹{total_value:,.2f}"
        )

    st.markdown("### 👥 Registered Users")

    st.dataframe(
        users_df,
        use_container_width=True,
        hide_index=True
    )

    st.markdown("### 🧾 All Transaction Records")

    if transactions_df.empty:
        st.info("No transactions available.")

    else:
        st.dataframe(
            transactions_df,
            use_container_width=True,
            hide_index=True
        )


# ---------------- FINAL NAVIGATION ----------------

def show_application():

    st.markdown("""
    <div class="hero-section">
        <h1>🌱 AgroMaxx</h1>
        <p>Smart Crop Recommendation & Market Insights</p>
    </div>
    """, unsafe_allow_html=True)

    top_col1, top_col2, top_col3 = st.columns([2, 1, 1])

    with top_col1:

        st.markdown(
            f"**Welcome, {st.session_state.username}**"
        )

        if st.session_state.user_role == "admin":
            st.caption("🛡️ Administrator Account")
        else:
            st.caption("🌾 Farmer Account")

    with top_col2:

        st.session_state.language = st.selectbox(
            "🌐 Language",
            LANGUAGES,
            index=LANGUAGES.index(
                st.session_state.language
            )
        )

    with top_col3:

        if st.button(
            "🚪 Logout",
            type="primary",
            use_container_width=True
        ):
            logout_user()

    st.markdown("---")

    pages = [
        "Home",
        "Crop Recommendation",
        "Crop Library",
        "Weather",
        "Mandi Prices",
        "Market Comparison",
        "Fertilizer Guide",
        "Farming Assistant",
        "Cart & Transactions"
    ]

    if st.session_state.user_role == "admin":
        pages.append("Admin Dashboard")

    selected_page = st.radio(
        "Main Navigation",
        pages,
        horizontal=True,
        key="main_navigation"
    )

    st.markdown("---")

    if selected_page == "Home":
        show_home()

    elif selected_page == "Crop Recommendation":
        show_crop_recommendation()

    elif selected_page == "Crop Library":
        show_crop_library()

    elif selected_page == "Weather":
        show_weather()

    elif selected_page == "Mandi Prices":
        show_mandi_prices()

    elif selected_page == "Market Comparison":
        show_market_comparison()

    elif selected_page == "Fertilizer Guide":
        show_fertilizer_guide()

    elif selected_page == "Farming Assistant":
        show_farming_assistant()

    elif selected_page == "Cart & Transactions":
        show_cart_transactions()

    elif selected_page == "Admin Dashboard":
        if st.session_state.user_role == "admin":
            show_admin_dashboard()
        else:
            st.error("Admin access required.")

    st.markdown("---")

    st.markdown("""
    <div style="text-align:center;padding:15px;color:#607267;">
        <b>🌱 AgroMaxx</b><br>
        Smart Crop Recommendation & Market Insights<br>
        <small>Educational agriculture assistance platform</small>
    </div>
    """, unsafe_allow_html=True)


# ---------------- APPLICATION START ----------------

if st.session_state.logged_in:
    show_application()
