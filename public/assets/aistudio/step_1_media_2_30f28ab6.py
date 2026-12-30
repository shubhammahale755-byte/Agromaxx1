import pandas as pd

DATA_PATH = "data/Crop_recommendation.csv"

df = pd.read_csv(DATA_PATH)

print("Dataset Loaded Successfully!")
print("Dataset Shape:", df.shape)
print("Columns:", df.columns.tolist())
print("\nMissing Values:")
print(df.isnull().sum())
print("\nCrop Categories:")
print(df["label"].unique())
print("\nCrop Distribution:")
print(df["label"].value_counts())

print("\nStatistical Summary:")
print(df.describe())