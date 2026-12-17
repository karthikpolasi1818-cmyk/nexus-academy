# Chapter: Principal Component Analysis (PCA)

## 1. Introduction
In the era of Big Data, we often deal with datasets containing hundreds or thousands of features (variables). While more data is generally good, having too many features leads to the **"Curse of Dimensionality,"** which makes models slow, hard to visualize, and prone to overfitting. **Principal Component Analysis (PCA)** is a dimensionality reduction technique that transforms a large set of variables into a smaller one while retaining as much information (variance) as possible.

## 2. Learning Objectives
*   Understand the intuition behind dimensionality reduction.
*   Learn how to identify the "Principal Components" of a dataset.
*   Understand the trade-off between information loss and simplicity.
*   Implement PCA using Python’s `scikit-learn` library.

## 3. Fundamental Concepts
Imagine you have a 3D object. If you shine a light on it, it casts a 2D shadow. If you position the light correctly, the shadow preserves the shape of the object. PCA does exactly this mathematically: it projects high-dimensional data onto a lower-dimensional plane while keeping the "shadow" as descriptive as possible.

## 4. Detailed Explanations
PCA works by finding new axes (Principal Components) that are:
1.  **Linear combinations** of the original features.
2.  **Orthogonal (perpendicular)** to each other (meaning they are uncorrelated).
3.  **Ranked by importance:** The first component captures the most variance, the second captures the next most, and so on.

## 5. Important Terminology
*   **Variance:** The spread of data points. PCA seeks to maximize this.
*   **Eigenvectors:** The directions of the new axes.
*   **Eigenvalues:** The magnitude of variance captured by each eigenvector.
*   **Explained Variance Ratio:** The percentage of the dataset's total variance contained in each principal component.

## 6. Formulas
While you don't need to calculate this by hand, the core of PCA involves the **Covariance Matrix ($C$)**.
For a dataset $X$, the covariance matrix is:
$$C = \frac{1}{n-1} (X - \bar{X})^T (X - \bar{X})$$
We then solve for the eigenvalues ($\lambda$) and eigenvectors ($v$) using:
$$Cv = \lambda v$$

## 7. Worked Example
Imagine a dataset with two features: **Height** and **Weight**. These are highly correlated.
1.  **Standardize:** Scale both to have a mean of 0 and standard deviation of 1.
2.  **Covariance:** Calculate how they move together.
3.  **Find Components:** PCA finds a line (PC1) that runs through the "long" axis of the data cloud.
4.  **Projection:** Instead of storing Height and Weight, you store the position of the point along PC1. You have successfully reduced 2D data to 1D.

## 8. Real-World Applications
*   **Image Compression:** Reducing the number of pixels/features while keeping the image recognizable.
*   **Genomics:** Analyzing thousands of gene expressions to find patterns in diseases.
*   **Finance:** Simplifying hundreds of stock market indicators into a few "market trends."

## 9. Code Example (Python)
```python
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
import numpy as np

# Sample data: 5 samples, 3 features
X = np.array([[2.5, 2.4, 0.5], [0.5, 0.7, 0.1], [2.2, 2.9, 0.8], [1.9, 2.2, 0.4], [3.1, 3.0, 0.9]])

# 1. Standardize the data
X_scaled = StandardScaler().fit_transform(X)

# 2. Apply PCA to reduce to 2 dimensions
pca = PCA(n_components=2)
X_reduced = pca.fit_transform(X_scaled)

print("Original shape:", X.shape)
print("Reduced shape:", X_reduced.shape)
print("Explained variance ratio:", pca.explained_variance_ratio_)
```

## 10. Common Mistakes
*   **Forgetting to Scale:** PCA is sensitive to the scale of data. If one feature is in "meters" and another in "millimeters," PCA will be biased. Always use `StandardScaler`.
*   **Over-reduction:** Reducing dimensions too much (e.g., to 1D when you need 5D) will lose critical information.
*   **Interpreting Components:** Because PCs are linear combinations, they lose their physical meaning (e.g., PC1 is no longer just "Height," it's a mix of Height and Weight).

## 11. Practical Exercises
1.  **Exploration:** Load the `Iris` dataset from `sklearn`. Apply PCA to reduce it to 2 components and plot the result on a scatter plot.
2.  **Analysis:** Check the `explained_variance_ratio_`. How much information did you lose by dropping the 3rd and 4th dimensions?
3.  **Comparison:** Run a simple classifier (like Logistic Regression) on the original dataset vs. the PCA-reduced dataset. Is there a significant drop in accuracy?

## 12. Interview/Revision Questions
*   **Q: Why do we standardize data before PCA?**
    *   *A:* Because PCA maximizes variance. If one feature has a larger range (e.g., 0–1000) than another (0–1), PCA will incorrectly assume the larger range feature is more important.
*   **Q: How do you choose the number of components?**
    *   *A:* Use the "Elbow Method" on a Scree Plot or choose a number that captures 95% of the total variance.
*   **Q: Is PCA a supervised or unsupervised technique?**
    *   *A:* Unsupervised. It does not use target labels ($y$) to find the components.

## 13. Chapter Summary
PCA is a powerful tool for simplifying complex datasets. By rotating our coordinate system to align with the directions of maximum variance, we can discard the "noise" (low-variance components) and keep the "signal" (high-variance components). Remember: **Standardize first, choose components wisely, and always check your explained variance.**