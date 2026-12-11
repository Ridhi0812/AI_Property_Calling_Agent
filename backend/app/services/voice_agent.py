QUESTIONS = {
    "interest": (
        "Namaste! Kya aap property purchase karne mein interested hain?"
    ),
    "budget": (
        "Aap property purchase ke liye kitna budget consider kar rahe hain?"
    ),
    "required_sqft": (
        "Aapko approximately kitne square feet ki property chahiye?"
    ),
    "property_type": (
        "Aap flat, plot ya independent house kis type ki property dekh rahe hain?"
    ),
    "preferred_location": (
        "Aap kis location mein property prefer karenge?"
    ),
    "buying_timeline": (
        "Aap kab tak property purchase karne ka plan kar rahe hain?"
    ),
    "purpose": (
        "Aap property self-use ke liye le rahe hain ya investment ke liye?"
    )
}


def get_first_question():
    return QUESTIONS["interest"]


def detect_interest(response: str):

    response = response.strip().lower()

    interested_words = [
        "yes",
        "haan",
        "ji",
        "interested",
        "interested hu",
        "interested hoon",
        "bilkul"
    ]

    not_interested_words = [
        "no",
        "nahi",
        "not interested",
        "interest nahi",
        "no interest"
    ]

    if any(
        word in response
        for word in interested_words
    ):
        return "interested"

    if any(
        word in response
        for word in not_interested_words
    ):
        return "not_interested"

    return "unclear"


def get_question(field: str):

    return QUESTIONS.get(field)


def get_next_field(current_field: str):

    fields = list(QUESTIONS.keys())

    try:
        index = fields.index(current_field)
    except ValueError:
        return None

    next_index = index + 1

    if next_index >= len(fields):
        return None

    return fields[next_index]


def qualify_response(
    current_field: str,
    response: str
):

    if current_field == "interest":

        result = detect_interest(response)

        if result == "interested":
            return {
                "status": "interested",
                "next_field": "budget"
            }

        elif result == "not_interested":
            return {
                "status": "not_interested",
                "next_field": None
            }

        else:
            return {
                "status": "unclear",
                "next_field": "interest"
            }

    return {
        "field": current_field,
        "value": response.strip(),
        "next_field": get_next_field(current_field)
    }