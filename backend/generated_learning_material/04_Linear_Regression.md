# Chapter: Linear Regression

## 1. Introduction
Linear Regression is the "Hello World" of machine learning. It is a fundamental statistical method used to model the relationship between two or more variables by fitting a linear equation to observed data. If you can understand how to draw a "line of best fit" through a scatter plot, you have already grasped the core intuition of linear regression.

## 2. Learning Objectives
By the end of this chapter, you will be able to:
*   Define linear regression and its purpose.
*   Understand the relationship between independent and dependent variables.
*   Interpret the components of the linear equation ($y = mx + b$).
*   Implement a simple linear regression model using Python.
*   Evaluate model performance using basic metrics.

## 3. Fundamental Concepts
At its heart, linear regression assumes that there is a linear relationship between an **input** (feature) and an **output** (target). 
*   **Simple Linear Regression:** Uses one input variable to predict one output.
*   **Multiple Linear Regression:** Uses two or more input variables to predict one output.

The goal is to find the "best" straight line that passes through the data points, minimizing the distance between the actual data points and the line.

## 4. Detailed Explanations
Imagine you are trying to predict the price of a house based on its square footage. You collect data on 100 houses. If you plot these on a graph (Square Footage on the x-axis, Price on the y-axis), you will likely see a trend: as square footage increases, price increases. Linear regression draws a straight line through these points to represent this trend.

### The Equation
The model is represented by the formula:
$$y = \beta_0 + \beta_1x + \epsilon$$

*   **$y$**: The predicted value (Dependent Variable).
*   **$x$**: The input value (Independent Variable).
*   **$\beta_0$ (Intercept)**: The value of $y$ when $x$ is 0.
*   **$\beta_1$ (Coefficient/Slope)**: How much $y$ changes for every one-unit change in $x$.
*   **$\epsilon$ (Error)**: The difference between the predicted value and the actual value.

## 5. Important Terminology
*   **Feature ($x$):** The input variable used for prediction.
*   **Target ($y$):** The variable we are trying to predict.
*   **Residual:** The vertical distance between a data point and the regression line (Actual - Predicted).
*   **Cost Function (MSE):** Mean Squared Error. A formula used to measure how "wrong" the model is. We want to minimize this.

## 6. Formulas
To find the best line, we minimize the **Mean Squared Error (MSE)**:
$$MSE = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat{y}_i)^2$$
Where $y_i$ is the actual value and $\hat{y}_i$ is the predicted value.

## 7. Worked Example
Suppose we have data on study hours ($x$) and exam scores ($y$):
*   (1 hr, 50), (2 hrs, 60), (3 hrs, 70)

If our model is $y = 40 + 10x$:
*   For $x=1$: $40 + 10(1) = 50$ (Error = 0)
*   For $x=2$: $40 + 10(2) = 60$ (Error = 0)
*   For $x=3$: $40 + 10(3) = 70$ (Error = 0)
The model fits perfectly! In real life, data is rarely this clean, so we use algorithms to minimize the error.

## 8. Real-World Applications
*   **Finance:** Predicting stock prices or asset values based on market trends.
*   **Healthcare:** Predicting blood pressure based on age and weight.
*   **Retail:** Forecasting sales based on advertising spend.

## 9. Code Example (Python/Scikit-Learn)
```python
import numpy as np
from sklearn.linear_model import LinearRegression

# Data: Hours studied vs Test Score
X = np.array([[1], [2], [3], [4]])
y = np.array([50, 60, 70, 80])

# Initialize and train model
model = LinearRegression()
model.fit(X, y)

# Predict for 5 hours
prediction = model.predict([[5]])
print(f"Predicted score for 5 hours: {prediction[0]}")
```

## 10. Common Mistakes
1.  **Correlation vs. Causation:** Just because two variables move together doesn't mean one causes the other.
2.  **Outliers:** Linear regression is very sensitive to outliers. A single extreme data point can pull the line away from the true trend.
3.  **Non-linear data:** Trying to fit a straight line to data that follows a curve (e.g., exponential growth) will result in poor predictions.

## 11. Practical Exercises
1.  **Manual Calculation:** Given two points (0, 2) and (2, 6), calculate the slope ($\beta_1$) and intercept ($\beta_0$).
2.  **Coding:** Use the `scikit-learn` library to load the "Boston Housing" dataset (or a similar simple dataset) and train a model to predict prices.
3.  **Visualization:** Use `matplotlib` to plot your regression line over your scatter plot.

## 12. Interview/Revision Questions
*   **Q: What is the difference between simple and multiple linear regression?**
    *   *A: Simple uses one feature; multiple uses two or more.*
*   **Q: What does the "Residual" represent?**
    *   *A: It represents the error or the difference between the observed value and the predicted value.*
*   **Q: Why do we square the errors in the MSE formula?**
    *   *A: To ensure that negative errors don't cancel out positive errors, and to penalize larger errors more heavily.*

## 13. Chapter Summary
Linear regression is a foundational tool for predictive modeling. By finding the line that minimizes the sum of squared residuals, we can quantify the relationship between variables. While simple, it serves as the building block for more complex algorithms like Neural Networks. Always remember to check for outliers and ensure your data actually follows a linear trend before relying on your model's predictions.