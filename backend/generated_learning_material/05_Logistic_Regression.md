# Chapter: Logistic Regression

## 1. Introduction
While Linear Regression is used to predict continuous values (like the price of a house), **Logistic Regression** is the go-to algorithm for **classification** problems. Despite its name, it is a classification algorithm used to predict the probability that a given input belongs to a specific category (e.g., "Is this email spam or not?").

## 2. Learning Objectives
By the end of this chapter, you will be able to:
*   Distinguish between regression and classification.
*   Understand the role of the Sigmoid function.
*   Interpret the output of a logistic model as a probability.
*   Implement a basic logistic regression model using Python.

## 3. Fundamental Concepts
Logistic Regression predicts the probability of an event occurring. Since probabilities must always be between 0 and 1, we cannot use a simple linear line (which goes to infinity). Instead, we "squash" the output of a linear equation into a range between 0 and 1 using the **Sigmoid Function**.

## 4. Detailed Explanations
### The Sigmoid Function
The core of logistic regression is the Sigmoid (or Logistic) function:
$$\sigma(z) = \frac{1}{1 + e^{-z}}$$
Where $z$ is the linear combination of inputs: $z = \beta_0 + \beta_1x_1 + \beta_2x_2 + ...$

*   If $z$ is a large positive number, $\sigma(z)$ approaches 1.
*   If $z$ is a large negative number, $\sigma(z)$ approaches 0.
*   If $z = 0$, $\sigma(z) = 0.5$.

### Decision Boundary
To make a final classification (e.g., Yes/No), we set a **threshold**, typically 0.5. If the predicted probability is $\ge 0.5$, we classify it as "1"; otherwise, we classify it as "0".

## 5. Important Terminology
*   **Binary Classification:** A task with only two possible outcomes (0 or 1).
*   **Sigmoid Function:** The mathematical function that maps any real-valued number into the range [0, 1].
*   **Log-Loss (Binary Cross-Entropy):** The cost function used to measure the performance of a classification model.
*   **Decision Boundary:** The threshold that separates the classes.

## 6. Formulas
1.  **Linear Equation:** $z = w_0 + w_1x_1$
2.  **Prediction:** $\hat{y} = \sigma(z) = \frac{1}{1 + e^{-z}}$
3.  **Cost Function:** $J(w) = -\frac{1}{n} \sum [y \log(\hat{y}) + (1-y) \log(1-\hat{y})]$

## 7. Worked Example
Imagine predicting if a student passes an exam based on hours studied ($x$).
*   Suppose the model is: $z = -4 + 2x$
*   If a student studies 3 hours: $z = -4 + 2(3) = 2$
*   Probability: $\sigma(2) = \frac{1}{1 + e^{-2}} \approx \frac{1}{1 + 0.135} \approx 0.88$
*   **Result:** 88% chance of passing. Since $0.88 > 0.5$, the model predicts "Pass".

## 8. Real-World Applications
*   **Healthcare:** Predicting if a tumor is malignant or benign.
*   **Finance:** Detecting credit card fraud (Fraud vs. Legitimate).
*   **Marketing:** Predicting if a customer will click on an ad.
*   **Email:** Spam filters (Spam vs. Not Spam).

## 9. Code Example (Python/Scikit-Learn)
```python
from sklearn.linear_model import LogisticRegression
import numpy as np

# Sample data: Hours studied vs Pass (1) or Fail (0)
X = np.array([[1], [2], [3], [4], [5]])
y = np.array([0, 0, 1, 1, 1])

# Train model
model = LogisticRegression()
model.fit(X, y)

# Predict probability for 3.5 hours of study
prediction = model.predict_proba([[3.5]])
print(f"Probability of passing: {prediction[0][1]:.2f}")
```

## 10. Common Mistakes
1.  **Using Linear Regression for Classification:** Linear regression can predict values outside [0, 1], which makes no sense for probabilities.
2.  **Ignoring Feature Scaling:** Logistic regression performs better when features are on a similar scale (e.g., normalized between 0 and 1).
3.  **Confusing Probability with Class:** Remember that the model outputs a *probability* (0.88), not the class itself (1). You must apply the threshold.

## 11. Practical Exercises
1.  **Manual Calculation:** Given $z = 0$, what is the probability? What if $z = 5$?
2.  **Implementation:** Use the `iris` dataset from Scikit-Learn to classify flowers as "Setosa" or "Not Setosa" using Logistic Regression.
3.  **Threshold Tuning:** What happens to your model's accuracy if you change the threshold from 0.5 to 0.7?

## 12. Interview/Revision Questions
*   **Q:** Why is it called "Logistic Regression" if it's a classification algorithm?
    *   *A:* Because it uses the linear regression equation as its foundation, then applies the logistic function to transform the output.
*   **Q:** What is the purpose of the Sigmoid function?
    *   *A:* To map any input value to a probability between 0 and 1.
*   **Q:** How do you handle multi-class classification (e.g., Cat, Dog, Bird)?
    *   *A:* Use "One-vs-Rest" (OvR) or "Multinomial" Logistic Regression.

## 13. Chapter Summary
*   Logistic Regression is a supervised learning algorithm for classification.
*   It uses the Sigmoid function to output probabilities.
*   It uses a threshold (usually 0.5) to make binary decisions.
*   It is highly interpretable and serves as the building block for more complex models like Neural Networks.