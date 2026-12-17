import asyncio
import json
import time
import re
from pathlib import Path

import httpx

BASE = "http://127.0.0.1:8000/api/v1"

SUBJECT = "Machine Learning"
LEVEL = "Absolute Beginner"
LANGUAGE = "English"
DAYS = 30
HOURS_PER_DAY = 2

MAX_CONCURRENT = 3
MAX_CHAPTERS = 12

OUTPUT = Path("generated_learning_material")
OUTPUT.mkdir(exist_ok=True)

semaphore = asyncio.Semaphore(MAX_CONCURRENT)


async def request(client, endpoint, payload):

    async with semaphore:

        start = time.perf_counter()

        response = await client.post(
            f"{BASE}/{endpoint}",
            json=payload
        )

        response.raise_for_status()

        data = response.json()
        elapsed = time.perf_counter() - start

        return data, elapsed


async def generate_note(client, chapter, index):

    try:

        data, elapsed = await request(
            client,
            "notes/generate",
            {
                "subject": SUBJECT,
                "chapter": chapter,
                "level": LEVEL,
                "language": LANGUAGE
            }
        )

        filename = re.sub(
            r"[^a-zA-Z0-9_-]+",
            "_",
            chapter
        ).strip("_")[:100]

        path = OUTPUT / f"{index:02d}_{filename}.md"

        path.write_text(
            data["content"],
            encoding="utf-8"
        )

        cached = data.get("cached", False)

        print(
            f"[SUCCESS] {chapter} | "
            f"{elapsed:.2f}s | Cached: {cached}",
            flush=True
        )

        return True

    except Exception as e:

        print(
            f"[FAILED] {chapter}: {e}",
            flush=True
        )

        return False


async def main():

    start = time.perf_counter()

    print("=" * 60)
    print("NEXUS ACADEMY - AUTOMATED AI LEARNING ENGINE")
    print("=" * 60)

    async with httpx.AsyncClient(
        timeout=150,
        trust_env=False
    ) as client:

        health = await client.get(
            "http://127.0.0.1:8000/health"
        )

        health.raise_for_status()

        print("[OK] Backend running")

        status = await client.get(
            f"{BASE}/ai/status"
        )

        status.raise_for_status()

        print("[OK] AI Provider:", status.json())

        print("\nGenerating AI answer and curriculum...")

        tutor_task = request(
            client,
            "ai/tutor",
            {
                "question": f"Explain {SUBJECT} simply.",
                "subject": SUBJECT,
                "level": LEVEL,
                "language": LANGUAGE
            }
        )

        course_task = request(
            client,
            "generator/course",
            {
                "subject": SUBJECT,
                "current_level": LEVEL,
                "target_level": "Advanced",
                "days": DAYS,
                "hours_per_day": HOURS_PER_DAY,
                "language": LANGUAGE,
                "goal": "Industry-ready professional skills"
            }
        )

        tutor_result, course_result = await asyncio.gather(
            tutor_task,
            course_task,
            return_exceptions=True
        )

        if isinstance(tutor_result, Exception):

            print("[FAILED] AI Professor:", tutor_result)

        else:

            tutor, tutor_time = tutor_result

            print(f"[OK] AI Professor: {tutor_time:.2f}s")

            (OUTPUT / "ai_professor.md").write_text(
                tutor["answer"],
                encoding="utf-8"
            )

        if isinstance(course_result, Exception):

            print("[FAILED] Course Generator:", course_result)
            return

        course_data, course_time = course_result

        print(f"[OK] Course Generator: {course_time:.2f}s")

        (OUTPUT / "curriculum.json").write_text(
            json.dumps(
                course_data,
                indent=2,
                ensure_ascii=False
            ),
            encoding="utf-8"
        )

        course = course_data["course"]

        print("\nCourse:", course["title"])

        chapters = []

        for module in course["modules"]:

            print("Module:", module["title"])

            chapters.extend(module["topics"])

        chapters = list(dict.fromkeys(chapters))
        selected = chapters[:MAX_CHAPTERS]

        print(f"\nTotal available chapters: {len(chapters)}")
        print(f"Generating {len(selected)} chapters...")
        print(f"Parallel requests: {MAX_CONCURRENT}\n")

        results = await asyncio.gather(
            *[
                generate_note(client, chapter, index)
                for index, chapter in enumerate(selected, 1)
            ]
        )

        success = sum(results)
        failed = len(results) - success

        print("\n" + "=" * 60)
        print("GENERATION REPORT")
        print("=" * 60)

        print("Subject:", SUBJECT)
        print("Successful chapters:", success)
        print("Failed chapters:", failed)
        print("Remaining unselected chapters:",
              len(chapters) - len(selected))

        print(
            "Total execution time:",
            round(time.perf_counter() - start, 2),
            "seconds"
        )

        print("Saved location:", OUTPUT.resolve())


if __name__ == "__main__":
    asyncio.run(main())
