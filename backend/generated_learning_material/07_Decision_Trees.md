# Chapter: Decision Trees

## 1. Introduction
Imagine you are trying to decide whether to go for a run. You might look at the weather: Is it raining? If yes, stay inside. If no, is it too cold? If yes, wear a jacket. If no, go for a run. This logical flow is exactly how a **Decision Tree** works. In machine learning, a decision tree is a flowchart-like structure used to make predictions by splitting data into smaller subsets based on specific features.

## 2. Learning Objectives
By the end of this chapter, you will be able to:
* Explain the structure of a decision tree (nodes, branches, leaves).
* Understand the concept of "impurity" and how trees choose where to split.
* Implement a basic decision tree using Python.
* Identify the strengths and weaknesses of the algorithm.

## 3. Fundamental Concepts
A decision tree mimics human decision-making. It starts at the **Root Node** and asks a question. Based on the answer, it follows a branch to a new node. This continues until it reaches a **Leaf Node**, which provides the final prediction (class or value).

## 4. Detailed Explanations
Decision trees work by recursively partitioning the data. The goal is to create subsets that are as "pure" as possible—meaning all items in a subset belong to the same category.

### How does it choose a split?
The algorithm looks at every feature and every possible value to find the one that best separates the data. It uses mathematical metrics to measure "impurity":
* **Gini Impurity:** Measures how often a randomly chosen element would be incorrectly labeled. A Gini score of 0 means the node is perfectly pure.
* **Entropy/Information Gain:** Measures the level of disorder or uncertainty in the data.

## 5. Important Terminology
* **Root Node:** The starting point of the tree.
* **Internal Node:** A decision point where the data is split.
* **Leaf Node:** The final output (prediction).
* **Branch:** A link between nodes representing the outcome of a test.
* **Pruning:** The process of removing branches that provide little power to classify instances, used to prevent overfitting.

## 6. Formulas
### Gini Impurity
For a set with $C$ classes, where $p_i$ is the probability of an item belonging to class $i$:
$$Gini = 1 - \sum_{i=1}^{C} p_i^2$$

### Entropy
$$Entropy = -\sum_{i=1}^{C} p_i \log_2(p_i)$$

## 7. Worked Example
**Scenario:** Predicting if a customer will buy a product.
* **Data:** 10 customers. 5 bought (Yes), 5 didn't (No).
* **Split 1:** "Is the customer over 30?"
    * If Yes: 4 bought, 1 didn't (High purity).
    * If No: 1 bought, 4 didn't (High purity).
* The algorithm chooses this split because it significantly reduces the uncertainty (impurity) compared to the starting state.

## 8. Real-World Applications
* **Finance:** Credit scoring (Will this person default on a loan?).
* **Healthcare:** Diagnosing diseases based on symptoms.
* **Marketing:** Customer churn prediction (Will this user cancel their subscription?).

## 9. Code Example (Python)
Using `scikit-learn`, the industry-standard library:

```python
from sklearn.tree import DecisionTreeClassifier
from sklearn.datasets import load_iris

# Load data
data = load_iris()
X, y = data.data, data.target

# Initialize and train
clf = DecisionTreeClassifier(max_depth=3)
clf.fit(X, y)

# Predict
print(clf.predict([X[0]]))
```

## 10. Common Mistakes
1. **Overfitting:** The tree becomes too complex, memorizing the training data rather than learning patterns. *Solution: Use pruning or limit the tree depth.*
2. **Ignoring Data Scaling:** Unlike linear regression, decision trees do not require data to be normalized or scaled. Beginners often waste time scaling data unnecessarily.
3. **High Variance:** Small changes in the data can result in a completely different tree structure.

## 11. Practical Exercises
1. **Manual Tree:** Draw a decision tree on paper for "Should I study for the exam?" using at least three features (e.g., "Exam is tomorrow?", "I am tired?", "I have notes?").
2. **Coding:** Use the `scikit-learn` library to train a decision tree on the "Titanic" dataset (available on Kaggle) to predict passenger survival.

## 12. Interview/Revision Questions
* **Q:** What is the difference between a Regression Tree and a Classification Tree?
    * *A:* Classification trees predict categories (Yes/No); Regression trees predict continuous numerical values (e.g., house prices).
* **Q:** How do you prevent a decision tree from overfitting?
    * *A:* By setting constraints like `max_depth`, `min_samples_split`, or by pruning the tree after it is built.
* **Q:** Why are decision trees considered "interpretable"?
    * *A:* Because you can visualize the exact logic path the model took to reach a decision, unlike "black-box" models like Neural Networks.

## 13. Chapter Summary
Decision trees are powerful, intuitive tools for classification and regression. They work by splitting data into pure subsets using metrics like Gini Impurity or Entropy. While they are easy to understand and visualize, they are prone to overfitting, which can be mitigated through pruning and depth control. They serve as the building blocks for more advanced algorithms like Random Forests and Gradient Boosting.