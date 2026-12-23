import asyncio
import json
import sys

import edge_tts


async def main(text: str, out_base: str, voice: str = "id-ID-ArdiNeural") -> None:
    com = edge_tts.Communicate(text, voice, boundary="WordBoundary")
    words = []
    with open(f"{out_base}.mp3", "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 10000
                words.append(
                    {
                        "text": chunk["text"],
                        "startMs": round(start),
                        "endMs": round(start + chunk["duration"] / 10000),
                    }
                )
    with open(f"{out_base}-words.json", "w") as f:
        json.dump(words, f, indent=2, ensure_ascii=False)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], sys.argv[2]))
