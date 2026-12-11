import pandas as pd
import re


def normalize_phone(phone):

    if pd.isna(phone):
        return None

    phone = str(phone).strip()

    # Excel may convert phone to float
    if phone.endswith(".0"):
        phone = phone[:-2]

    digits = re.sub(r"\D", "", phone)

    if not digits:
        return None

    # Indian phone number normalization
    if len(digits) == 10:
        digits = "91" + digits

    elif len(digits) == 11 and digits.startswith("0"):
        digits = "91" + digits[1:]

    elif len(digits) == 12 and digits.startswith("91"):
        pass

    else:
        return None

    # Validate Indian mobile number
    mobile = digits[2:]

    if len(mobile) != 10:
        return None

    if mobile[0] not in "6789":
        return None

    return "+91" + mobile


def normalize_consent(value):

    if pd.isna(value):
        return "unknown"

    value = str(value).strip().lower()

    positive_values = {
        "yes",
        "true",
        "1",
        "consented",
        "approved"
    }

    negative_values = {
        "no",
        "false",
        "0",
        "not consented",
        "denied"
    }

    if value in positive_values:
        return "consented"

    if value in negative_values:
        return "not_consented"

    return "unknown"


def process_excel(file):

    try:
        df = pd.read_excel(file)

    except Exception as error:
        raise ValueError(
            f"Could not read Excel file: {error}"
        )

    df.columns = [
        str(column).strip().lower()
        for column in df.columns
    ]

    if "phone" not in df.columns:
        raise ValueError(
            "Excel file must contain a Phone column"
        )

    # Consent column must be present
    if "consent" not in df.columns:
        raise ValueError(
            "Excel file must contain a Consent column"
        )

    if "name" not in df.columns:
        df["name"] = None

    results = []
    seen = set()

    for _, row in df.iterrows():

        phone = normalize_phone(row["phone"])

        # Invalid phone
        if not phone:
            continue

        # Duplicate inside same Excel file
        if phone in seen:
            continue

        seen.add(phone)

        consent = normalize_consent(
            row["consent"]
        )

        name = row["name"]

        if pd.isna(name):
            name = None
        else:
            name = str(name).strip()

        results.append({
            "name": name,
            "phone": phone,
            "consent_status": consent
        })

    return results