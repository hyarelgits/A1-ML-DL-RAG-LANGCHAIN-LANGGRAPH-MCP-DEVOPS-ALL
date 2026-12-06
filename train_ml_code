"""
Advanced Customer Predictor
Author: Hyarel

Technologies:
- PostgreSQL
- Pandas
- Polars
- Pipeline
- XGBoost
- LightGBM
- CatBoost
- Optuna
- MLflow
- Joblib

"""

# ============================================================
# IMPORTS
# ============================================================

import warnings
warnings.filterwarnings("ignore")

import pandas as pd
import polars as pl
import psycopg2
import joblib

import optuna
import mlflow
import mlflow.xgboost

from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    mean_squared_error
)

from xgboost import (
    XGBClassifier,
    XGBRegressor
)

from lightgbm import LGBMClassifier
from catboost import CatBoostClassifier


# ============================================================
# STEP 1 : LOAD DATA
# ============================================================

print("\n========== STEP 1 : LOAD DATA ==========\n")

conn = psycopg2.connect(
    host="localhost",
    dbname="customer_db",
    user="postgres",
    password="postgres123"
)

query = """
SELECT
    age,
    monthly_spend,
    visits,
    tenure_months,
    high_value
FROM customers
ORDER BY id
"""

df = pd.read_sql(query, conn)

conn.close()

print(df.head())
print("\nShape:", df.shape)

# Polars Demo

df_pl = pl.from_pandas(df)

print("\nPolars Preview:")
print(df_pl.head(3))


# ============================================================
# STEP 2 : EDA
# ============================================================

print("\n========== STEP 2 : EDA ==========\n")

print(df.describe())

print("\nClass Distribution")

print(df["high_value"].value_counts())


# ============================================================
# STEP 3 : PREPROCESSING
# ============================================================

print("\n========== STEP 3 : PREPROCESS ==========\n")

X = df[
    [
        "age",
        "monthly_spend",
        "visits",
        "tenure_months"
    ]
]

y = df["high_value"]

preprocess = Pipeline(
    [
        (
            "imputer",
            SimpleImputer(strategy="median")
        ),
        (
            "scaler",
            StandardScaler()
        )
    ]
)

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42
)

X_train_p = preprocess.fit_transform(X_train)

X_test_p = preprocess.transform(X_test)

print("Preprocessing Completed")


# ============================================================
# STEP 4 : OPTUNA
# ============================================================

print("\n========== STEP 4 : OPTUNA ==========\n")


def objective(trial):

    params = {
        "max_depth": trial.suggest_int(
            "max_depth",
            2,
            5
        ),

        "learning_rate": trial.suggest_float(
            "learning_rate",
            0.01,
            0.30
        ),

        "n_estimators": trial.suggest_int(
            "n_estimators",
            50,
            200
        ),

        "eval_metric": "logloss"
    }

    model = XGBClassifier(**params)

    model.fit(
        X_train_p,
        y_train
    )

    pred = model.predict(X_test_p)

    return accuracy_score(
        y_test,
        pred
    )


study = optuna.create_study(
    direction="maximize"
)

study.optimize(
    objective,
    n_trials=10
)

print("Best Parameters")
print(study.best_params)

print("Best Accuracy")
print(study.best_value)


# ============================================================
# STEP 5 : TRAIN XGBOOST
# ============================================================

print("\n========== STEP 5 : XGBOOST ==========\n")

xgb_model = XGBClassifier(
    **study.best_params,
    eval_metric="logloss"
)

xgb_model.fit(
    X_train_p,
    y_train
)

y_pred = xgb_model.predict(
    X_test_p
)

acc = accuracy_score(
    y_test,
    y_pred
)

print("Accuracy:", acc)

print("\nClassification Report")

print(
    classification_report(
        y_test,
        y_pred
    )
)

print("\nConfusion Matrix")

print(
    confusion_matrix(
        y_test,
        y_pred
    )
)


# ============================================================
# STEP 6 : LIGHTGBM
# ============================================================

print("\n========== STEP 6 : LIGHTGBM ==========\n")

lgb_model = LGBMClassifier(
    verbose=-1
)

lgb_model.fit(
    X_train_p,
    y_train
)

lgb_acc = accuracy_score(
    y_test,
    lgb_model.predict(X_test_p)
)

print(
    "LightGBM Accuracy:",
    lgb_acc
)


# ============================================================
# STEP 7 : CATBOOST
# ============================================================

print("\n========== STEP 7 : CATBOOST ==========\n")

cat_model = CatBoostClassifier(
    verbose=False
)

cat_model.fit(
    X_train_p,
    y_train
)

cat_acc = accuracy_score(
    y_test,
    cat_model.predict(X_test_p)
)

print(
    "CatBoost Accuracy:",
    cat_acc
)


# ============================================================
# STEP 8 : REGRESSOR
# ========================================

print("\n========== STEP 8 : REGRESSOR ==========\n")

X2 = df[
    [
        "age",
        "visits",
        "tenure_months"
    ]
]

y2 = df["monthly_spend"]

X2_train, X2_test, y2_train, y2_test = train_test_split(
    X2,
    y2,
    test_size=0.20,
    random_state=42
)

xgb_reg = XGBRegressor(
    n_estimators=100,
    max_depth=3,
    learning_rate=0.1
)

xgb_reg.fit(
    X2_train,
    y2_train
)

pred2 = xgb_reg.predict(
    X2_test
)

mse = mean_squared_error(
    y2_test,
    pred2
)

print("MSE:", mse)


# ============================================================
# STEP 9 : FEATURE IMPORTANCE
# ============================================================

print("\n========== STEP 9 : FEATURE IMPORTANCE ==========\n")

importance = xgb_model.feature_importances_

features = [
    "age",
    "monthly_spend",
    "visits",
    "tenure_months"
]

for feature, score in zip(
    features,
    importance
):
    print(
        feature,
        "=",
        round(float(score), 4)
    )


# ============================================================
# STEP 10 : MLFLOW
# ============================================================

print("\n========== STEP 10 : MLFLOW ==========\n")

mlflow.set_experiment(
    "customer-predictor-advanced"
)

with mlflow.start_run():

    mlflow.log_param(
        "algorithm",
        "xgboost"
    )

    mlflow.log_param(
        "best_params",
        str(study.best_params)
    )

    mlflow.log_metric(
        "accuracy",
        float(acc)
    )

    mlflow.xgboost.log_model(
        xgb_model,
        artifact_path="xgb_model"
    )

    print(
        "MLflow Logging Complete"
    )


# ============================================================
# STEP 11 : SAVE MODELS
# ============================================================

print("\n========== STEP 11 : SAVE ==========\n")

joblib.dump(
    xgb_model,
    "xgb_model.pkl"
)

joblib.dump(
    preprocess,
    "preprocess.pkl"
)

joblib.dump(
    xgb_reg,
    "xgb_reg.pkl"
)

joblib.dump(
    lgb_model,
    "lgb_model.pkl"
)

joblib.dump(
    cat_model,
    "cat_model.pkl"
)

print("Files Saved Successfully")
