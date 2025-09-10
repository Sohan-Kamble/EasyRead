import pandas as pd
from tkinter import Tk, filedialog

def clean_value(val):
    """
    Convert cell value into string digit.
    Treat NaN or '*' as empty.
    """
    if pd.isna(val) or str(val).strip() == "*":
        return ""
    return str(int(float(val))) if str(val).strip().isdigit() else str(val).strip()


def extract_day_block(block):
    """
    Extract Open Pan, Open, Close, Close Pan from a 3x3 block
    Handles NaN and '*' as nulls.
    """
    # Open Pan (left column, vertical 3 digits)
    open_pan = "".join([clean_value(x) for x in block.iloc[:, 0]])
    open_pan = int(open_pan) if open_pan else None

    # Open (middle number, row=1 col=1)
    open_val = clean_value(block.iloc[1, 1])
    open_val = int(open_val) if open_val else None

    # Close (top-right digit, row=0 col=2)
    close_val = clean_value(block.iloc[0, 2])
    close_val = int(close_val) if close_val else None

    # Close Pan (right column, vertical 3 digits)
    close_pan = "".join([clean_value(x) for x in block.iloc[:, 2]])
    close_pan = int(close_pan) if close_pan else None

    return [open_pan, open_val, close_val, close_pan]


def transform_data(data_df):
    """
    Transform full weekly data into 1-row per week format
    """
    weeks = []
    for i in range(0, len(data_df), 3):   # 3 rows = 1 week
        block3 = data_df.iloc[i:i+3, :].reset_index(drop=True)
        row_values = []

        # Each day spans 3 columns (Mon–Sat = 18 cols total)
        for j in range(0, block3.shape[1], 3):
            day_block = block3.iloc[:, j:j+3]
            row_values.extend(extract_day_block(day_block))

        weeks.append(row_values)
    return weeks


def main():
    # File picker dialog
    Tk().withdraw()
    data_file = filedialog.askopenfilename(title="Select Data-for-Prediction.xlsx")
    format_file = filedialog.askopenfilename(title="Select format-data.xlsx")

    # Load input Excel files
    raw_df = pd.read_excel(data_file, header=1)

    # Keep date column separately
    date_series = raw_df.iloc[:, 0]  

    # Drop Date column for transformation
    data_df = raw_df.iloc[:, 1:]   

    format_df = pd.read_excel(format_file)

    # Transform weekly data
    weeks_data = transform_data(data_df)

    # Copy format and fill
    output_df = format_df.copy()
    for idx, week in enumerate(weeks_data):
        if idx < len(output_df):
            # Insert date (take first date from each 3-row block)
            output_df.iloc[idx, 0] = date_series.iloc[idx * 3]

            # Fill transformed values
            for col_idx, val in enumerate(week, start=1):
                output_df.iloc[idx, col_idx] = val

    # Save result
    output_file = r"C:\Users\Lenovo\Downloads\output.xlsx"
    output_df.to_excel(output_file, index=False)
    print(f"✅ Transformation complete. Saved as {output_file}")


if __name__ == "__main__":
    main()


# import pandas as pd
# from tkinter import Tk, filedialog

# def extract_day_block(block):
#     """
#     Extract Open Pan, Open, Close, Close Pan from a 3x3 block
#     """
#     # Open Pan (left column, vertical 3 digits)
#     open_pan = int("".join(block.iloc[:, 0].astype(str)))

#     # Open (middle number, row=1 col=1)
#     open_val = int(block.iloc[1, 1])

#     # Close (top-right digit, row=0 col=2)
#     close_val = int(block.iloc[0, 2])

#     # Close Pan (right column, vertical 3 digits)
#     close_pan = int("".join(block.iloc[:, 2].astype(str)))

#     return [open_pan, open_val, close_val, close_pan]


# def transform_data(data_df):
#     """
#     Transform full weekly data into 1-row per week format
#     """
#     weeks = []
#     for i in range(0, len(data_df), 3):   # 3 rows = 1 week
#         block3 = data_df.iloc[i:i+3, :].reset_index(drop=True)
#         row_values = []

#         # Each day spans 3 columns (Mon–Sat = 18 cols total)
#         for j in range(0, block3.shape[1], 3):
#             day_block = block3.iloc[:, j:j+3]
#             row_values.extend(extract_day_block(day_block))

#         weeks.append(row_values)
#     return weeks


# def main():
#     # File picker dialog
#     Tk().withdraw()
#     data_file = filedialog.askopenfilename(title="Select Data-for-Prediction.xlsx")
#     format_file = filedialog.askopenfilename(title="Select format-data.xlsx")

#     # Load input Excel files
#     # Skip the first header row and drop the Date column
#     data_df = pd.read_excel(data_file, header=1)  
#     data_df = data_df.iloc[:, 1:]  # remove Date col

#     format_df = pd.read_excel(format_file)

#     # Transform weekly data
#     weeks_data = transform_data(data_df)

#     # Copy format and fill
#     output_df = format_df.copy()
#     for idx, week in enumerate(weeks_data):
#         if idx < len(output_df):
#             output_df.iloc[idx, 1:] = week  # keep Date column intact

#     # Save result
#     output_file = "output.xlsx"
#     output_df.to_excel(output_file, index=False)
#     print(f"✅ Transformation complete. Saved as {output_file}")


# if __name__ == "__main__":
#     main()
