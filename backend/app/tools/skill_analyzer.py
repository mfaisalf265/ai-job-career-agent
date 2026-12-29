def calculate_score(matched: list[str], missing: list[str]) -> int | None:
    total = len(matched) + len(missing)
    if total == 0:
        return None
    return round(len(matched) / total * 100)