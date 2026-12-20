# Bulk imports

The admin can load stock under **Stock** and cadets under **Cadets**, from a CSV file. In a spreadsheet, save or download the sheet as CSV.

The whole file is checked first. If any row is wrong, the app lists the rows and saves nothing. Otherwise it says how many are new or changed and asks before saving. Every column must be there, in any order. **A blank cell leaves what is already saved.** Nothing missing from the file is deleted.

**Never commit real cadet data.** The samples below are made up, and `.gitignore` keeps CSV files out of the project.

## Try the samples

Copy each block into a plain text file (`sample-stock.csv`, `sample-cadets.csv`). Import the stock first, because the cadets' holdings refer to its barcodes. The `DEMO` barcodes and student IDs do not clash with real ones; delete the sample cadets and items when you are done.

## Stock

```csv
Barcode,Item,Category,On hand,Unserviceable,Status
DEMO 0001,Demo Blouse Medium,Demo items,12,0,In stock
DEMO 0002,Demo Cap 7 1/4,Demo items,0,1,Out of stock
DEMO 0003,"Demo Belt, black",Demo items,5,0,In stock
```

| Column | What to put |
|---|---|
| Barcode | Required. An existing barcode updates that item; a new one adds an item. |
| Item, Category | Required for a new item. A new category becomes a new folder. |
| On hand, Unserviceable | Whole numbers. They **replace** the saved counts, with no record in the transaction log. |
| Status | Not read: the app works it out from On hand. |

## Cadets

```csv
Student ID,Name,Class year,Branch,AS level,Sizes,Current holdings
DEMO001,"Sample, Alex",2028,Air Force,AS200,Flight cap=7 1/4; Service coat=40R,DEMO 0001 x2; DEMO 0002
DEMO002,"Sample, Blair",2027,Space Force,300,Boots=9.5,DEMO 0003 x1
DEMO003,"Sample, Casey",2029,Air Force,AS100,,
```

| Column | What to put |
|---|---|
| Student ID | Required. Letters, numbers and dashes. It decides which cadet a row is about. If your spreadsheet drops leading zeros, format the column as text. |
| Name | `Last, First`, in quotes if you edit the file by hand. Required for a new cadet. A cadet saved without an ID is matched by exactly this name. |
| Class year | Such as `2028`. |
| Branch | `Air Force` or `Space Force`. Required for a new cadet. |
| AS level | `AS100`, `AS150`, `AS200`, `AS250`, `AS300`, `AS400` or `AS500` (or the number alone). |
| Sizes | `Name=value`, separated by `;`. Names: Flight cap, Service coat, Blues shirt, Blues pants or skirt, Low quarters, OCP cap, OCP blouse, OCP pants, Boots, PT shirt, PT shorts. |
| Current holdings | Barcodes separated by `;`, each with `x2` and so on for more than one. |

Holdings are recorded as **Already has**, so stock counts do not change. The import only adds what the cadet does not already show, so importing the same file again adds nothing. It never takes items away; log a **Return** for that.
