"""Local (no-LLM) companion logic + prompt construction for LLM providers.

This mirrors the browser-side local engine so the backend is fully useful with
no API key. Safety framing is identical: predictions describe facial
*expressions*, not inner feelings; the user's self-report always wins; we never
diagnose.
"""
from __future__ import annotations

from .schemas import ChatRequest

JOKES = [
    "Why did the scarecrow win an award? He was outstanding in his field.",
    "I told my computer I needed a break — now it won't stop sending me KitKats.",
    "Why don't skeletons fight each other? They don't have the guts.",
]

BREATHING = {
    "kind": "breathing",
    "title": "Box breathing (about 1 minute)",
    "steps": [
        "Breathe in slowly through your nose for 4 counts.",
        "Hold gently for 4 counts.",
        "Breathe out through your mouth for 4 counts.",
        "Hold for 4 counts, then repeat 3–4 times.",
    ],
}
GROUNDING = {
    "kind": "grounding",
    "title": "5-4-3-2-1 grounding",
    "steps": [
        "Name 5 things you can see.",
        "Notice 4 things you can feel.",
        "Listen for 3 things you can hear.",
        "Find 2 things you can smell.",
        "Take 1 slow breath and notice 1 thing you can taste.",
    ],
}
HABIT = {
    "kind": "habit",
    "title": "Keep the good momentum",
    "steps": [
        "Jot down one thing that went well today.",
        "Share the good moment with someone, or save it in a note.",
        "Pick one small thing you can repeat tomorrow.",
    ],
}
REFLECTION = {
    "kind": "reflection",
    "title": "A tiny check-in",
    "steps": [
        "On a scale of 1–10, how is your energy right now?",
        "What is one thing you need in the next hour?",
        "Is there one small, doable next step?",
    ],
}

EMOTION_MESSAGE: dict[str, dict[str, str]] = {
    "happy": {
        "supportive": "You look like you're having a good moment — I love to see it. Want to hold onto what made today feel good?",
        "funny": "Someone is glowing today! Save some of that sparkle, the rest of us are running low.",
        "motivational": "Great energy — ride it. What is one thing you could channel this momentum into?",
        "calm": "A lovely, bright moment. Take a breath and let yourself enjoy it for a second.",
    },
    "sad": {
        "supportive": "It's okay to have heavier moments. I'm here with you — want to tell me what's on your mind?",
        "funny": "Rough patch? Here's a tiny laugh on the house — no pressure to smile.",
        "motivational": "Low moments are real, and they pass. One small, kind step for yourself counts today.",
        "calm": "Let's slow things down together. A minute of easy breathing might take a little weight off.",
    },
    "angry": {
        "supportive": "Looks like something might be frustrating. Want to talk it through, or would a short pause help first?",
        "funny": "Feeling fired up? Let's vent the steam the fun way before it fogs up the room.",
        "motivational": "That intensity is energy. Let's point it somewhere useful once the edge comes down a notch.",
        "calm": "Let's take the temperature down gently. A slow grounding exercise can help your shoulders drop.",
    },
    "surprised": {
        "supportive": "Oh! Something caught you off guard. Good surprise or the other kind?",
        "funny": "That's quite the face! Did the plot twist get you, or did someone eat the last snack?",
        "motivational": "Surprises shake things up — sometimes that's where good ideas sneak in.",
        "calm": "A little jolt there. Take a steady breath and let things settle back into place.",
    },
    "fearful": {
        "supportive": "You look a little on edge, and that's completely human. I'm right here if you want company.",
        "funny": "Spooked? Even brave folks jump at their own shadow sometimes. Let's shake it off.",
        "motivational": "Nerves often show up right before something that matters. One small step at a time.",
        "calm": "Let's steady the ground under you. A slow breath, and we'll take the next bit gently.",
    },
    "disgusted": {
        "supportive": "Something not sitting right? Totally fair. Want to set it aside for a moment?",
        "funny": "That's the universal 'who microwaved fish?' face. Let's reset the vibe.",
        "motivational": "Noticing what you don't want is useful — it points you toward what you do.",
        "calm": "Let's gently shift focus. A couple of easy breaths can clear the air a little.",
    },
    "neutral": {
        "supportive": "Just checking in — no assumptions here. How are things going for you right now?",
        "funny": "Cool, calm, and mysterious today. I respect the poker face. How's it really going?",
        "motivational": "A steady baseline is a great place to launch from. Anything you'd like to make progress on?",
        "calm": "Nice and even right now. A good moment for a slow breath and a small check-in.",
    },
}

UNCERTAIN_LINE = {
    "supportive": "I can't read your expression clearly right now, so I won't guess. How are you actually feeling?",
    "funny": "My face-reading goggles are foggy — help me out, how are you doing for real?",
    "motivational": "The reading is unclear, and that's fine — your own words matter more. What's on your mind?",
    "calm": "The signal is a little unclear, so let's just check in simply. How are you right now?",
}


def _activity(emotion: str, style: str) -> dict | None:
    if style == "funny":
        return {"kind": "joke", "title": "A quick laugh", "steps": [JOKES[0]]}
    return {
        "sad": BREATHING,
        "fearful": BREATHING,
        "angry": GROUNDING,
        "happy": HABIT,
        "neutral": REFLECTION,
    }.get(emotion)


def local_reply(req: ChatRequest) -> tuple[str, dict | None]:
    """Deterministic local reply. Returns (text, activity_or_none)."""
    using_self_report = req.selfReportedMood is not None
    effective = req.selfReportedMood or req.emotion
    uncertain = req.uncertain and not using_self_report

    if uncertain:
        text = UNCERTAIN_LINE[req.style]
        activity = None
    else:
        text = EMOTION_MESSAGE[effective][req.style]
        if using_self_report:
            text = f"Thanks for telling me how you feel. {text}"
        activity = _activity(effective, req.style)

    if req.userMessage and req.userMessage.strip():
        text = f"I hear you — thanks for sharing that. {text}"

    return text, activity
