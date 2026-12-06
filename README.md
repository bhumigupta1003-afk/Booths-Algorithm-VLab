# Booth's Algorithm Virtual Lab

## 1. Introduction

Booth's Algorithm Virtual Lab is an interactive educational tool developed using HTML, CSS, and JavaScript. It helps students understand signed binary multiplication using Booth's Algorithm and its Radix-4 variant.

## 2. Objectives

- To understand signed binary multiplication using 2's complement.
- To simulate Radix-2 Booth's Algorithm.
- To simulate Radix-4 Booth's Algorithm.
- To display step-by-step register operations.
- To compare Booth's Algorithm with the Shift-and-Add method.
- To verify the final product.

## 3. Technologies Used

- HTML5
- CSS3
- JavaScript

## 4. Features

- Interactive learning interface.
- Radix-2 and Radix-4 simulation.
- Support for 4-bit, 8-bit, and 16-bit signed numbers.
- Step-by-step register display.
- Arithmetic right shift demonstration.
- Final product in decimal and binary.
- Automatic product verification.
- Best-case and worst-case comparison.
- Pre-test and post-test quizzes.
- Learning progress tracking.

## 5. Project Files

- `index.html` – Main webpage structure.
- `style.css` – Styling and responsive design.
- `script.js` – Algorithm implementation.
- `README.md` – Project documentation.

## 6. How to Run

1. Download or clone the repository.
2. Open the project folder.
3. Open `index.html` in a web browser.
4. Select the bit size and algorithm.
5. Enter the multiplicand (M) and multiplier (Q).
6. Click the Run button to view the simulation.

No additional software installation is required.

## 7. Algorithms Implemented

### Radix-2 Booth's Algorithm

Uses Q(0) and Q(-1) bit pairs to determine addition, subtraction, or no operation.

### Radix-4 Booth's Algorithm

Uses overlapping three-bit groups to perform 0, +M, -M, +2M, and -2M operations.

Both algorithms demonstrate arithmetic right shifts and generate the final signed product.

## 8. Testing and Verification

The virtual lab was tested using positive and negative operands with both algorithms.

| Test Case | Algorithm | M | Q | Expected Product |
|---|---|---:|---:|---:|
| 1 | Radix-2 | 3 | 2 | 6 |
| 2 | Radix-2 | -3 | 2 | -6 |
| 3 | Radix-4 | -5 | -3 | 15 |
| 4 | Radix-4 | -3 | 2 | -6 |

All four tested cases produced the expected products.

## 9. Conclusion

The Booth's Algorithm Virtual Lab provides an interactive way to understand signed binary multiplication. It demonstrates Radix-2 and Radix-4 methods through step-by-step register operations and compares their performance with the conventional Shift-and-Add method.
