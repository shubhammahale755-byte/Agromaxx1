
# AgroMaxx

AgroMaxx is a crop recommendation and market information app that I am building as my internship project. You enter your soil and weather values, and it suggests which crop could suit those conditions. It also has a few other tools a farmer might find handy.

It is built with Python and Streamlit, with a Random Forest model for the recommendations and SQLite for storage.

## What it does

- **Crop recommendation:** takes N, P, K, temperature, humidity, soil pH and rainfall, and shows the top three crops with their probabilities
- **Crop library:** search Indian crops by name or category
- **Weather dashboard:** enter weather readings and get a simple farming tip
- **Mandi prices and market comparison:** save prices and compare them across markets
- **Fertilizer guide:** basic information about N, P and K
- **Farming assistant:** answers common questions by matching keywords
- **Cart and transactions:** keeps a record of items (no real payments)
- **Accounts:** user sign-up and login, plus an admin dashboard

## Running it

You need Python installed. From the project folder:

```bash
pip install streamlit pandas numpy plotly joblib scikit-learn
streamlit run streamlit_app.py
```

The app opens in your browser. Create an account from the Sign Up tab to get started.

### Admin login

The admin password is not stored in the code. Set it in your terminal before starting the app.

Windows (PowerShell):

```powershell
$env:AGROMAXX_ADMIN_PASSWORD="choose-a-password"
```

macOS or Linux:

```bash
export AGROMAXX_ADMIN_PASSWORD="choose-a-password"
```

The default admin username is `admin`.

## The model

The model is a Random Forest with 100 trees that can recommend 22 crops. Humidity and rainfall have the most influence on its predictions overall, and soil pH the least.

The trained model is saved as `crop_model.pkl`. To train it again, put the dataset at `data/Crop_recommendation.csv` and run:

```bash
python train_model.py
```

## Things to keep in mind

This is a student project, so please don't make real farming or selling decisions based on it.

- Weather is typed in by hand, and the 7-day forecast is randomly generated
- The sample mandi price list is random too, not real market data
- The model does not consider your location or the season
- The language menu is there, but the screens are not translated yet
- If your database was created with `database.py`, saving mandi prices fails because the column names don't match the app. I still need to fix this

## What I want to add next

- Live weather data
- Real mandi prices from an official source
- Proper Hindi and Marathi translations
