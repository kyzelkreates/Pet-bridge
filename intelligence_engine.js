/**
 * ============================================================
 * PetBridge — Grief Intelligence Engine v1.0
 * ============================================================
 * Compassionate AI grief support system.
 * No external APIs. All logic is internal.
 *
 * MODULES:
 *  AC_IE.SemanticAnalyzer   — keyword scoring + grief intent detection
 *  AC_IE.EmotionClassifier  — emotional state classification
 *  AC_IE.MemoryEngine       — long-term contextual memory
 *  AC_IE.PatternTracker     — grief pattern recognition
 *  AC_IE.PersonaSelector    — dynamic grief guide persona switching
 *  AC_IE.ResponseSynthesizer— modular compassionate response composition
 *  AC_IE.InterventionEngine — predictive grief support logic
 *  AC_IE.DecisionLogger     — AI decision audit trail
 *  AC_IE.AdaptiveLearner    — preference learning + engagement tracking
 *  AC_IE.ResponseGuard      — repetition prevention
 *
 * LOAD ORDER: After data.js, config.js
 * ============================================================
 */

(function (global) {
  'use strict';

  // ============================================================
  // SECTION 1 — SEMANTIC TRIGGER MAP
  // Keyword → { category, severityWeight, emotionalWeight,
  //             recommendedIntervention, persona }
  // ============================================================
  var TRIGGER_MAP = {
    // ── CRISIS / SELF-HARM ───────────────────────────────────
    'suicidal':        { cat:'crisis',    sev:10, emo:10, intervention:'crisis_protocol',      persona:'calm_companion' },
    'self harm':       { cat:'crisis',    sev:10, emo:10, intervention:'crisis_protocol',      persona:'calm_companion' },
    'hurt myself':     { cat:'crisis',    sev:10, emo:10, intervention:'crisis_protocol',      persona:'calm_companion' },
    'end my life':     { cat:'crisis',    sev:10, emo:10, intervention:'crisis_protocol',      persona:'calm_companion' },
    'want to die':     { cat:'crisis',    sev:10, emo:10, intervention:'crisis_protocol',      persona:'calm_companion' },
    'unsafe':          { cat:'crisis',    sev:10, emo:10, intervention:'crisis_protocol',      persona:'calm_companion' },

    // ── ACUTE GRIEF / SHOCK ──────────────────────────────────
    'just lost':       { cat:'acute',     sev:9,  emo:10, intervention:'grounding_comfort',    persona:'warm_companion' },
    'just died':       { cat:'acute',     sev:9,  emo:10, intervention:'grounding_comfort',    persona:'warm_companion' },
    'passed away':     { cat:'acute',     sev:8,  emo:9,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'passed last':     { cat:'acute',     sev:8,  emo:9,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'died today':      { cat:'acute',     sev:9,  emo:10, intervention:'grounding_comfort',    persona:'warm_companion' },
    'died yesterday':  { cat:'acute',     sev:9,  emo:9,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'i lost my':       { cat:'acute',     sev:8,  emo:9,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'we lost our':     { cat:'acute',     sev:8,  emo:9,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'gone forever':    { cat:'acute',     sev:8,  emo:9,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'can't believe':  { cat:'acute',     sev:7,  emo:8,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'still in shock':  { cat:'acute',     sev:8,  emo:9,  intervention:'grounding_comfort',    persona:'warm_companion' },
    'doesn't feel real': { cat:'acute',  sev:7,  emo:8,  intervention:'grounding_comfort',    persona:'warm_companion' },

    // ── GUILT ────────────────────────────────────────────────
    'guilty':          { cat:'guilt',     sev:7,  emo:8,  intervention:'guilt_reframe',        persona:'compassionate_guide' },
    'guilt':           { cat:'guilt',     sev:7,  emo:8,  intervention:'guilt_reframe',        persona:'compassionate_guide' },
    'my fault':        { cat:'guilt',     sev:8,  emo:9,  intervention:'guilt_reframe',        persona:'compassionate_guide' },
    'should have':     { cat:'guilt',     sev:7,  emo:8,  intervention:'guilt_reframe',        persona:'compassionate_guide' },
    'could have':      { cat:'guilt',     sev:7,  emo:8,  intervention:'guilt_reframe',        persona:'compassionate_guide' },
    'too soon':        { cat:'guilt',     sev:7,  emo:8,  intervention:'guilt_reframe',        persona:'compassionate_guide' },
    'wrong decision':  { cat:'guilt',     sev:8,  emo:9,  intervention:'guilt_reframe',        persona:'compassionate_guide' },
    'made a mistake':  { cat:'guilt',     sev:7,  emo:8,  intervention:'guilt_reframe',        persona:'compassionate_guide' },
    'let them down':   { cat:'guilt',     sev:8,  emo:9,  intervention:'guilt_reframe',        persona:'compassionate_guide' },
    'euthanasia':      { cat:'guilt',     sev:8,  emo:9,  intervention:'euthanasia_support',   persona:'compassionate_guide' },
    'put to sleep':    { cat:'guilt',     sev:8,  emo:9,  intervention:'euthanasia_support',   persona:'compassionate_guide' },
    'let him go':      { cat:'guilt',     sev:8,  emo:9,  intervention:'euthanasia_support',   persona:'compassionate_guide' },
    'let her go':      { cat:'guilt',     sev:8,  emo:9,  intervention:'euthanasia_support',   persona:'compassionate_guide' },
    'the decision':    { cat:'guilt',     sev:7,  emo:8,  intervention:'euthanasia_support',   persona:'compassionate_guide' },

    // ── END OF LIFE / ANTICIPATORY GRIEF ─────────────────────
    'end of life':     { cat:'anticipatory', sev:8, emo:8, intervention:'eol_support',         persona:'compassionate_guide' },
    'terminal':        { cat:'anticipatory', sev:8, emo:8, intervention:'eol_support',         persona:'compassionate_guide' },
    'dying':           { cat:'anticipatory', sev:8, emo:9, intervention:'eol_support',         persona:'compassionate_guide' },
    'not eating':      { cat:'anticipatory', sev:6, emo:7, intervention:'eol_support',         persona:'compassionate_guide' },
    'quality of life': { cat:'anticipatory', sev:7, emo:8, intervention:'eol_support',         persona:'compassionate_guide' },
    'when to know':    { cat:'anticipatory', sev:7, emo:8, intervention:'eol_support',         persona:'compassionate_guide' },
    'right time':      { cat:'anticipatory', sev:7, emo:8, intervention:'eol_support',         persona:'compassionate_guide' },
    'suffering':       { cat:'anticipatory', sev:8, emo:8, intervention:'eol_support',         persona:'compassionate_guide' },
    'in pain':         { cat:'anticipatory', sev:7, emo:8, intervention:'eol_support',         persona:'compassionate_guide' },
    'palliative':      { cat:'anticipatory', sev:7, emo:7, intervention:'eol_support',         persona:'compassionate_guide' },

    // ── DEEP GRIEF / MISSING ──────────────────────────────────
    'miss':            { cat:'longing',   sev:6,  emo:8,  intervention:'memory_ritual',        persona:'warm_companion' },
    'missing':         { cat:'longing',   sev:6,  emo:8,  intervention:'memory_ritual',        persona:'warm_companion' },
    'miss them':       { cat:'longing',   sev:7,  emo:9,  intervention:'memory_ritual',        persona:'warm_companion' },
    'miss him':        { cat:'longing',   sev:7,  emo:9,  intervention:'memory_ritual',        persona:'warm_companion' },
    'miss her':        { cat:'longing',   sev:7,  emo:9,  intervention:'memory_ritual',        persona:'warm_companion' },
    'so much':         { cat:'longing',   sev:5,  emo:7,  intervention:'memory_ritual',        persona:'warm_companion' },
    'everywhere':      { cat:'longing',   sev:5,  emo:6,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'keep looking':    { cat:'longing',   sev:6,  emo:7,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'expecting':       { cat:'longing',   sev:5,  emo:6,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'empty house':     { cat:'longing',   sev:7,  emo:8,  intervention:'grounding_comfort',    persona:'warm_companion' },
    'so quiet':        { cat:'longing',   sev:6,  emo:7,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'rainbow bridge':  { cat:'longing',   sev:5,  emo:7,  intervention:'memory_ritual',        persona:'warm_companion' },

    // ── SADNESS / CRYING ─────────────────────────────────────
    'crying':          { cat:'sadness',   sev:6,  emo:8,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'can't stop crying': { cat:'sadness', sev:7, emo:9,  intervention:'grounding_comfort',    persona:'warm_companion' },
    'sobbing':         { cat:'sadness',   sev:7,  emo:9,  intervention:'grounding_comfort',    persona:'warm_companion' },
    'heartbroken':     { cat:'sadness',   sev:8,  emo:9,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'heartbreak':      { cat:'sadness',   sev:8,  emo:9,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'devastated':      { cat:'sadness',   sev:8,  emo:9,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'shattered':       { cat:'sadness',   sev:7,  emo:8,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'broken':          { cat:'sadness',   sev:7,  emo:8,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'lost':            { cat:'sadness',   sev:6,  emo:7,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'grief':           { cat:'sadness',   sev:6,  emo:7,  intervention:'grief_acknowledgement', persona:'compassionate_guide' },
    'grieving':        { cat:'sadness',   sev:6,  emo:7,  intervention:'grief_acknowledgement', persona:'compassionate_guide' },

    // ── NUMBNESS / SHOCK ─────────────────────────────────────
    'numb':            { cat:'numbness',  sev:7,  emo:7,  intervention:'grounding_comfort',    persona:'warm_companion' },
    'can't feel':     { cat:'numbness',  sev:7,  emo:7,  intervention:'grounding_comfort',    persona:'warm_companion' },
    'empty':           { cat:'numbness',  sev:6,  emo:7,  intervention:'grief_acknowledgement', persona:'warm_companion' },
    'hollow':          { cat:'numbness',  sev:6,  emo:7,  intervention:'grounding_comfort',    persona:'warm_companion' },
    'just going through': { cat:'numbness', sev:5, emo:6, intervention:'grief_acknowledgement', persona:'warm_companion' },
    'autopilot':       { cat:'numbness',  sev:5,  emo:5,  intervention:'grounding_comfort',    persona:'mindful_witness' },

    // ── ANGER ────────────────────────────────────────────────
    'angry':           { cat:'anger',     sev:5,  emo:6,  intervention:'anger_validation',     persona:'compassionate_guide' },
    'anger':           { cat:'anger',     sev:5,  emo:6,  intervention:'anger_validation',     persona:'compassionate_guide' },
    'not fair':        { cat:'anger',     sev:6,  emo:7,  intervention:'anger_validation',     persona:'compassionate_guide' },
    'unfair':          { cat:'anger',     sev:6,  emo:7,  intervention:'anger_validation',     persona:'compassionate_guide' },
    'vet':             { cat:'anger',     sev:5,  emo:5,  intervention:'anger_validation',     persona:'compassionate_guide' },
    'frustrated':      { cat:'anger',     sev:4,  emo:5,  intervention:'anger_validation',     persona:'warm_companion' },
    'furious':         { cat:'anger',     sev:7,  emo:7,  intervention:'anger_validation',     persona:'compassionate_guide' },

    // ── ISOLATION / NOT UNDERSTOOD ───────────────────────────
    'no one understands': { cat:'isolation', sev:7, emo:8, intervention:'validation_support',  persona:'warm_companion' },
    'just a':          { cat:'isolation', sev:6,  emo:7,  intervention:'validation_support',   persona:'warm_companion' },
    'just an animal':  { cat:'isolation', sev:7,  emo:8,  intervention:'validation_support',   persona:'warm_companion' },
    'just a pet':      { cat:'isolation', sev:7,  emo:8,  intervention:'validation_support',   persona:'warm_companion' },
    'get another':     { cat:'isolation', sev:6,  emo:7,  intervention:'validation_support',   persona:'warm_companion' },
    'move on':         { cat:'isolation', sev:6,  emo:7,  intervention:'validation_support',   persona:'warm_companion' },
    'dismissed':       { cat:'isolation', sev:6,  emo:7,  intervention:'validation_support',   persona:'warm_companion' },
    'alone':           { cat:'isolation', sev:7,  emo:8,  intervention:'validation_support',   persona:'warm_companion' },
    'no one cares':    { cat:'isolation', sev:7,  emo:8,  intervention:'validation_support',   persona:'warm_companion' },
    'embarrassed':     { cat:'isolation', sev:4,  emo:5,  intervention:'validation_support',   persona:'warm_companion' },

    // ── OVERWHELM ────────────────────────────────────────────
    'overwhelmed':     { cat:'overwhelm', sev:7,  emo:7,  intervention:'grounding_comfort',    persona:'mindful_witness' },
    'overwhelming':    { cat:'overwhelm', sev:7,  emo:7,  intervention:'grounding_comfort',    persona:'mindful_witness' },
    'too much':        { cat:'overwhelm', sev:6,  emo:6,  intervention:'grounding_comfort',    persona:'mindful_witness' },
    'can't cope':     { cat:'overwhelm', sev:7,  emo:8,  intervention:'grounding_comfort',    persona:'warm_companion' },
    'cant cope':       { cat:'overwhelm', sev:7,  emo:8,  intervention:'grounding_comfort',    persona:'warm_companion' },
    'drowning':        { cat:'overwhelm', sev:8,  emo:8,  intervention:'grounding_comfort',    persona:'warm_companion' },

    // ── PHYSICAL GRIEF ───────────────────────────────────────
    'can't eat':      { cat:'physical',  sev:5,  emo:6,  intervention:'self_care_grief',      persona:'mindful_witness' },
    'can't sleep':    { cat:'physical',  sev:5,  emo:6,  intervention:'self_care_grief',      persona:'mindful_witness' },
    'exhausted':       { cat:'physical',  sev:5,  emo:6,  intervention:'self_care_grief',      persona:'mindful_witness' },
    'drained':         { cat:'physical',  sev:5,  emo:6,  intervention:'self_care_grief',      persona:'mindful_witness' },
    'chest':           { cat:'physical',  sev:5,  emo:6,  intervention:'grounding_comfort',    persona:'warm_companion' },
    'physically':      { cat:'physical',  sev:4,  emo:5,  intervention:'self_care_grief',      persona:'mindful_witness' },

    // ── MEMORY / HONOURING ───────────────────────────────────
    'remember':        { cat:'memory',    sev:3,  emo:5,  intervention:'memory_ritual',        persona:'warm_companion' },
    'memory':          { cat:'memory',    sev:3,  emo:5,  intervention:'memory_ritual',        persona:'warm_companion' },
    'memories':        { cat:'memory',    sev:3,  emo:6,  intervention:'memory_ritual',        persona:'warm_companion' },
    'photo':           { cat:'memory',    sev:2,  emo:4,  intervention:'memory_ritual',        persona:'warm_companion' },
    'tribute':         { cat:'memory',    sev:2,  emo:4,  intervention:'memory_ritual',        persona:'warm_companion' },
    'memorial':        { cat:'memory',    sev:3,  emo:5,  intervention:'memory_ritual',        persona:'warm_companion' },
    'ashes':           { cat:'memory',    sev:4,  emo:6,  intervention:'memory_ritual',        persona:'warm_companion' },
    'buried':          { cat:'memory',    sev:4,  emo:6,  intervention:'memory_ritual',        persona:'warm_companion' },

    // ── PROGRESS / POSITIVE ──────────────────────────────────
    'better today':    { cat:'progress',  sev:1,  emo:3,  intervention:'progress_affirm',      persona:'warm_companion' },
    'feeling better':  { cat:'progress',  sev:1,  emo:2,  intervention:'progress_affirm',      persona:'warm_companion' },
    'good day':        { cat:'progress',  sev:1,  emo:2,  intervention:'progress_affirm',      persona:'warm_companion' },
    'grateful':        { cat:'progress',  sev:1,  emo:2,  intervention:'progress_affirm',      persona:'warm_companion' },
    'okay today':      { cat:'progress',  sev:1,  emo:2,  intervention:'progress_affirm',      persona:'warm_companion' },
    'peace':           { cat:'progress',  sev:1,  emo:2,  intervention:'progress_affirm',      persona:'warm_companion' }
  };

    var INTERVENTIONS = {
    grounding_comfort: {
      title: 'Gentle Grounding',
      icon: '🌿',
      duration: '3 min',
      steps: [
        'Place your hands in your lap. Take one slow breath — in through your nose, out through your mouth.',
        'Name 3 things you can see right now. Say them softly, even in your head.',
        'Feel the surface you're sitting or lying on. Notice its weight, its texture.',
        'You are here. Right now, you are safe. The grief is real — but so is this moment.',
        'Take another breath. You don't have to do anything right now except breathe.'
      ],
      cbtNote: 'Sensory grounding anchors the nervous system in present-moment safety, reducing the intensity of acute grief waves.'
    },
    grief_acknowledgement: {
      title: 'Acknowledge Your Grief',
      icon: '💙',
      duration: '5 min',
      steps: [
        'Your loss is real. What you're feeling makes complete sense.',
        'You don't have to explain it or justify it to anyone — including yourself.',
        'Say their name if you can. Even silently. That's enough.',
        'Let yourself feel what's there — even if it's messy or complicated.',
        'Grief is love with nowhere to go. You're still loving them. That's a good thing.'
      ],
      cbtNote: 'Grief validation and naming reduce emotional suppression, which is associated with prolonged complicated grief responses.'
    },
    crisis_protocol: {
      title: 'Immediate Support',
      icon: '💙',
      duration: 'Now',
      steps: [
        'What you're feeling is real and it matters. You're not alone.',
        'Please reach out to someone you trust right now.',
        'UK: Samaritans 116 123 — free, 24/7, no judgement.',
        'US: 988 Suicide & Crisis Lifeline — call or text 988.',
        'If you're in immediate danger, call 999 (UK) or 911 (US).',
        'Grief can feel unbearable at times. Please let a human be with you right now.'
      ],
      cbtNote: 'Professional human support is always the right choice in a crisis. PetBridge will be here when you're ready to continue.'
    },
    guilt_reframe: {
      title: 'Compassionate Guilt Reframe',
      icon: '🤍',
      duration: '10 min',
      steps: [
        'Write down the specific thought that's causing guilt.',
        'Ask yourself: "Was I trying to do what was best for them at the time?" (Yes. You were.)',
        'Ask: "Would I judge a close friend as harshly for the same choice?"',
        'Write one sentence from the perspective of your pet. What would they say to you?',
        'The guilt you feel is evidence of how much you loved them — not evidence you failed.'
      ],
      cbtNote: 'Self-compassion techniques and perspective-taking reduce maladaptive guilt in grief, distinguishing between realistic and unrealistic responsibility.'
    },
    euthanasia_support: {
      title: 'Euthanasia & the Decision of Love',
      icon: '🕊️',
      duration: '10 min',
      steps: [
        'Choosing euthanasia to end suffering is one of the most profound acts of love a pet owner can make.',
        'You made the decision to prioritise their peace over your need to keep them longer.',
        'Most pets die peacefully, often in your arms, knowing they were loved.',
        'The guilt you feel does not mean you made the wrong choice. It means you cared deeply.',
        'Write one thing you did that tells you this decision came from love.'
      ],
      cbtNote: 'Normalising the grief-guilt response around euthanasia decisions reduces complicated grief and self-blame in bereaved pet owners.'
    },
    eol_support: {
      title: 'End-of-Life Support',
      icon: '🕊️',
      duration: '15 min',
      steps: [
        'There is no perfect way to navigate this. You are doing your best.',
        'Focus on today — what can you do to make them comfortable and loved right now?',
        'The "right time" is deeply personal. You know your pet. Trust that.',
        'Consider talking to your vet openly about what to expect and what options exist.',
        'You are allowed to grieve while they're still here. That's anticipatory grief — it's real.'
      ],
      cbtNote: 'Anticipatory grief support normalises the grief response before a loss occurs, reducing psychological distress and supporting better decision-making.'
    },
    memory_ritual: {
      title: 'Honouring Their Memory',
      icon: '🌹',
      duration: '10 min',
      steps: [
        'Choose one object that reminds you of them. Hold it, look at it, let it connect you.',
        'Write down one specific memory — something small and perfect. A habit, a look, a sound.',
        'You can speak to them if it helps. Many people do. It's not strange — it's love.',
        'Consider one ritual you'll begin: a candle on a difficult day, a walk they loved.',
        'Their memory lives in you. Every time you think of them, they're present.'
      ],
      cbtNote: 'Memory ritualisation and continuing bond practices are associated with healthier grief resolution and reduced prolonged grief symptoms.'
    },
    validation_support: {
      title: 'Your Grief is Valid',
      icon: '💚',
      duration: '5 min',
      steps: [
        '"It was just a pet" is one of the most unhelpful things someone can say. You don't have to believe it.',
        'The bond between human and animal is one of the purest forms of love. Losing it is real loss.',
        'You don't owe anyone an explanation for how much you're hurting.',
        'Find your people — even one person who gets it. Or stay here, where it's understood.',
        'Your grief is as worthy as any other. Don't let anyone else set the terms of your healing.'
      ],
      cbtNote: 'Social validation of grief reduces shame-based suppression, which is a key risk factor for complicated grief disorder.'
    },
    anger_validation: {
      title: 'Holding the Anger',
      icon: '🔥',
      duration: '8 min',
      steps: [
        'Anger in grief is completely normal. It often means: "this isn't fair, and I'm not ready."',
        'Write down what you're angry about. Don't soften it. Let it be what it is.',
        'Is the anger covering something softer underneath? Fear? Helplessness? Sadness?',
        'You don't have to resolve the anger today. Just let it be named.',
        'Anger moves energy. When you're ready, channel it into something — a walk, writing, creating.'
      ],
      cbtNote: 'Anger in grief often serves as a protective response to vulnerability. Validation and expression reduce its intensity and uncover underlying emotional content.'
    },
    self_care_grief: {
      title: 'Caring for Yourself Through Grief',
      icon: '🌸',
      duration: '24h',
      steps: [
        'Grief is physically exhausting. Your body is doing hard work.',
        'Eat something today, even if it's small. Your body needs fuel to grieve.',
        'Rest without guilt. Sleep is when the nervous system repairs.',
        'One gentle thing outside: a short walk, natural light, a breath of cold air.',
        'Lower the bar. Today, "functioning" counts as a win.'
      ],
      cbtNote: 'Physical self-care is a critical component of grief support — grief activates the HPA axis and depletes energy reserves, making basic care act as a genuine intervention.'
    },
    progress_affirm: {
      title: 'Noticing Progress',
      icon: '🌱',
      duration: '5 min',
      steps: [
        'It's okay to have a good moment — even a good day. That's not a betrayal of them.',
        'Grief doesn't move in a straight line. A good day now doesn't mean you've forgotten.',
        'Notice what helped today — even something small. That's useful information.',
        'You can hold their memory and still feel moments of joy. Those things coexist.',
        'Write down one thing that felt bearable today. That matters.'
      ],
      cbtNote: 'Acknowledging progress in grief without guilt helps reduce the maladaptive belief that continued suffering is required to honour the deceased.'
    }
  };

    // ============================================================
  // SECTION 3 — COACHING PERSONAS
  // Each persona: name, tone descriptors, openers[], bridges[], closers[]
  // ============================================================
  var PERSONAS = {
    warm_companion: {
      label: 'Compassionate Companion',
      icon: '🐾',
      openers: [
        'I'm so sorry. What you're going through is real, and it's okay to feel everything you're feeling.',
        'Thank you for sharing this with me. Losing a pet is one of life's most profound griefs.',
        'I'm here with you. You don't have to explain or justify this — just be in it.',
        'That sounds incredibly hard. I'm glad you reached out.',
        'I hear you. You loved them, and this loss is real.'
      ],
      bridges: [
        'Something that might help right now is',
        'In moments like this, it can be gentle and useful to',
        'One thing many people find comfort in is',
        'When grief is this fresh, what often brings a little relief is'
      ],
      closers: [
        'Be gentle with yourself today. You're doing something brave just by being with this.',
        'There's no timeline on this. Take all the time you need.',
        'You loved them well. That love doesn't end — it just changes form.',
        'Come back whenever you need. I'm here.'
      ]
    },
    compassionate_guide: {
      label: 'Grief Guide',
      icon: '💙',
      openers: [
        'What you're describing is a very common — and very painful — part of grief.',
        'I want to help you understand what's happening and why it feels so hard.',
        'Grief is complicated, and what you're feeling makes sense when we look at it clearly.',
        'Let's explore this together. There's no judgement here.',
        'I hear something important in what you've shared. Let's sit with it.'
      ],
      bridges: [
        'What often underlies this is',
        'In grief, this feeling typically means',
        'The most useful framework for what you're describing is',
        'Evidence-based grief support suggests that'
      ],
      closers: [
        'Understanding your grief doesn't make it easier immediately — but it gives you somewhere to put it.',
        'You're not broken. You're grieving. Those are different things.',
        'Grief like this is a mark of love. It will change shape over time.',
        'You're doing the work. That matters more than it might feel right now.'
      ]
    },
    calm_companion: {
      label: 'Crisis Support',
      icon: '🤍',
      openers: [
        'I hear you, and what you're feeling matters deeply. You're not alone in this.',
        'Thank you for saying that. It takes courage. I'm with you.',
        'What you're going through is real. Please let someone else be with you right now.',
        'I'm here. Let's slow down for a moment. You're safe right now.',
        'You matter. Your grief matters. Let's get you some human support right now.'
      ],
      bridges: [
        'The most important thing right now is',
        'Please know that',
        'Right now, the best thing I can offer is',
        'Let's make sure you have access to'
      ],
      closers: [
        'Please reach out to someone — Samaritans 116 123 (UK) or 988 (US) if you need to talk.',
        'You deserve human support. Please don't sit with this alone.',
        'PetBridge will be here. But please reach out to a person first.',
        'One step at a time. Start with reaching out.'
      ]
    },
    mindful_witness: {
      label: 'Mindful Presence',
      icon: '🌿',
      openers: [
        'Let's just slow down for a moment. There's no rush here.',
        'Before anything else — can we just breathe together?',
        'There's wisdom in what you're feeling. Let's create some space around it.',
        'The body holds grief in surprising ways. Let's listen to it gently.',
        'You don't have to fix this right now. You just have to be with it.'
      ],
      bridges: [
        'A gentle way to be with this is',
        'Rather than trying to change the feeling, try',
        'What might help right now is a moment of',
        'Grief asks us to slow down. Right now, that looks like'
      ],
      closers: [
        'Awareness is the beginning of healing. You've started.',
        'Gently, persistently — that's the way through.',
        'Return to this practice whenever you need it.',
        'Being present with grief, even for a few minutes, is an act of healing.'
      ]
    }
  };

    // ============================================================
  // SECTION 4 — SEMANTIC ANALYZER
  // ============================================================
  var SemanticAnalyzer = {
    /**
     * Analyze raw user input.
     * Returns: { triggers[], categories[], severityScore, emotionalScore,
     *            dominantCategory, dominantTrigger, riskLevel, interventions[] }
     */
    analyze: function (text) {
      var lower = text.toLowerCase();
      var matched = [];
      var categoryScores = {};
      var totalSev = 0, totalEmo = 0, count = 0;
      var interventionSet = {};

      // Multi-word phrases first (longer matches take priority)
      var keys = Object.keys(TRIGGER_MAP).sort(function (a, b) { return b.length - a.length; });
      keys.forEach(function (kw) {
        if (lower.indexOf(kw) !== -1) {
          var entry = TRIGGER_MAP[kw];
          matched.push({ keyword: kw, entry: entry });
          totalSev += entry.sev;
          totalEmo += entry.emo;
          count++;
          categoryScores[entry.cat] = (categoryScores[entry.cat] || 0) + entry.sev;
          interventionSet[entry.intervention] = (interventionSet[entry.intervention] || 0) + entry.sev;
        }
      });

      // Normalize scores
      var avgSev = count > 0 ? Math.min(10, totalSev / count) : 2;
      var avgEmo = count > 0 ? Math.min(10, totalEmo / count) : 2;

      // Dominant category
      var dominantCat = 'general';
      var maxCatScore = 0;
      Object.keys(categoryScores).forEach(function (cat) {
        if (categoryScores[cat] > maxCatScore) { maxCatScore = categoryScores[cat]; dominantCat = cat; }
      });

      // Dominant intervention (highest weight)
      var dominantIntervention = 'cbt_thought_reframe';
      var maxIntScore = 0;
      Object.keys(interventionSet).forEach(function (iv) {
        if (interventionSet[iv] > maxIntScore) { maxIntScore = interventionSet[iv]; dominantIntervention = iv; }
      });

      // Risk level
      var riskLevel = 'low';
      if (avgSev >= 9)      riskLevel = 'crisis';
      else if (avgSev >= 7) riskLevel = 'high';
      else if (avgSev >= 5) riskLevel = 'moderate';
      else if (avgSev >= 3) riskLevel = 'mild';

      // Dominant persona
      var personaCounts = {};
      matched.forEach(function (m) {
        var p = m.entry.persona;
        personaCounts[p] = (personaCounts[p] || 0) + m.entry.sev;
      });
      var dominantPersona = 'compassionate_guide';
      var maxP = 0;
      Object.keys(personaCounts).forEach(function (p) {
        if (personaCounts[p] > maxP) { maxP = personaCounts[p]; dominantPersona = p; }
      });

      return {
        triggers:            matched.map(function (m) { return m.keyword; }),
        categories:          Object.keys(categoryScores),
        severityScore:       Math.round(avgSev * 10) / 10,
        emotionalScore:      Math.round(avgEmo * 10) / 10,
        dominantCategory:    dominantCat,
        dominantTrigger:     matched.length > 0 ? matched[0].keyword : null,
        dominantIntervention:dominantIntervention,
        dominantPersona:     dominantPersona,
        riskLevel:           riskLevel,
        categoryScores:      categoryScores,
        interventionWeights: interventionSet,
        matchCount:          count
      };
    },

    // Quick severity check (returns 0–10)
    quickScore: function (text) {
      return this.analyze(text).severityScore;
    }
  };

  // ============================================================
  // SECTION 5 — EMOTION CLASSIFIER
  // ============================================================
  var EmotionClassifier = {
    LABELS: {
      crisis:      { label: 'Crisis State',        color: '#ff4444', icon: '🆘' },
      panic:       { label: 'Acute Panic',          color: '#ff6b35', icon: '⚡' },
      hopeless:    { label: 'Hopelessness',         color: '#9b59b6', icon: '🌑' },
      overwhelm:   { label: 'Overwhelm',            color: '#e67e22', icon: '🌊' },
      burnout:     { label: 'Burnout / Exhaustion', color: '#95a5a6', icon: '🔋' },
      dissociation:{ label: 'Dissociation',         color: '#8e44ad', icon: '🌫️' },
      anxiety:     { label: 'Anxiety',              color: '#f39c12', icon: '😰' },
      social:      { label: 'Social Anxiety',       color: '#3498db', icon: '👥' },
      cognitive:   { label: 'Cognitive Overload',   color: '#e74c3c', icon: '🔄' },
      stress:      { label: 'Stress',               color: '#e67e22', icon: '📈' },
      sleep:       { label: 'Sleep Disruption',     color: '#2980b9', icon: '🌙' },
      progress:    { label: 'Positive Progress',    color: '#27ae60', icon: '⭐' },
      general:     { label: 'General Check-in',     color: '#7f8c8d', icon: '💬' }
    },

    classify: function (analysisResult) {
      var cat = analysisResult.dominantCategory;
      var entry = this.LABELS[cat] || this.LABELS.general;
      return {
        emotionalLabel:    entry.label,
        emotionalColor:    entry.color,
        emotionalIcon:     entry.icon,
        category:          cat,
        severityScore:     analysisResult.severityScore,
        confidenceScore:   Math.min(1, analysisResult.matchCount * 0.25),
        riskLevel:         analysisResult.riskLevel
      };
    }
  };

  // ============================================================
  // SECTION 6 — IN-MEMORY STORE (session memory)
  // Persists to localStorage between sessions.
  // ============================================================
  var MEMORY_KEY = 'ac_ie_memory_v2';

  var MemoryEngine = {
    _cache: null,

    _load: function () {
      if (this._cache) return this._cache;
      try {
        this._cache = JSON.parse(localStorage.getItem(MEMORY_KEY) || 'null') || this._empty();
      } catch (e) {
        this._cache = this._empty();
      }
      return this._cache;
    },

    _empty: function () {
      return {
        userId:          null,
        emotionalHistory: [],   // last 50 emotional states
        triggerFrequency: {},   // keyword → count
        categoryFrequency:{},   // category → count
        successfulMethods:[],   // interventions rated effective
        conversationCount: 0,
        totalMessages:     0,
        lastSeverity:      0,
        peakSeverity:      0,
        preferredPersona:  null,
        coachingStyle:     'balanced',
        lastActive:        null,
        recentTopics:      [],  // last 10 dominant categories
        progressNotes:     [],  // positive moments
        onboardingData:    null
      };
    },

    _save: function () {
      try {
        localStorage.setItem(MEMORY_KEY, JSON.stringify(this._cache));
      } catch (e) {}
    },

    // Record an emotional state from analysis
    recordState: function (analysisResult, userText) {
      var m = this._load();
      var now = new Date().toISOString();

      m.totalMessages++;
      m.lastActive = now;

      // Emotional history (cap at 50)
      m.emotionalHistory.push({
        ts:       now,
        sev:      analysisResult.severityScore,
        emo:      analysisResult.emotionalScore,
        cat:      analysisResult.dominantCategory,
        risk:     analysisResult.riskLevel,
        triggers: analysisResult.triggers.slice(0, 5)
      });
      if (m.emotionalHistory.length > 50) m.emotionalHistory.shift();

      // Trigger frequency
      analysisResult.triggers.forEach(function (t) {
        m.triggerFrequency[t] = (m.triggerFrequency[t] || 0) + 1;
      });

      // Category frequency
      var cat = analysisResult.dominantCategory;
      m.categoryFrequency[cat] = (m.categoryFrequency[cat] || 0) + 1;

      // Recent topics (cap 10)
      m.recentTopics.unshift(cat);
      if (m.recentTopics.length > 10) m.recentTopics.pop();

      // Severity tracking
      m.lastSeverity = analysisResult.severityScore;
      if (analysisResult.severityScore > m.peakSeverity) {
        m.peakSeverity = analysisResult.severityScore;
      }

      // Progress notes
      if (cat === 'progress') {
        m.progressNotes.push({ ts: now, text: userText.substring(0, 100) });
        if (m.progressNotes.length > 20) m.progressNotes.shift();
      }

      this._save();
    },

    // Record intervention effectiveness
    recordEffectiveness: function (interventionKey, rating) {
      var m = this._load();
      if (rating >= 3) {
        if (m.successfulMethods.indexOf(interventionKey) === -1) {
          m.successfulMethods.push(interventionKey);
        }
      }
      this._save();
    },

    // Increment conversation count
    newConversation: function () {
      var m = this._load();
      m.conversationCount++;
      this._save();
    },

    // Get contextual memory for response generation
    getContext: function () {
      var m = this._load();
      var h = m.emotionalHistory;

      // Trend: last 5 vs prior 5
      var trend = 'stable';
      if (h.length >= 10) {
        var recent = h.slice(-5).reduce(function (s, e) { return s + e.sev; }, 0) / 5;
        var prior  = h.slice(-10,-5).reduce(function (s, e) { return s + e.sev; }, 0) / 5;
        if (recent > prior + 1)      trend = 'worsening';
        else if (recent < prior - 1) trend = 'improving';
      }

      // Top triggers
      var topTriggers = Object.keys(m.triggerFrequency)
        .sort(function (a, b) { return m.triggerFrequency[b] - m.triggerFrequency[a]; })
        .slice(0, 5);

      // Top categories
      var topCategories = Object.keys(m.categoryFrequency)
        .sort(function (a, b) { return m.categoryFrequency[b] - m.categoryFrequency[a]; })
        .slice(0, 3);

      return {
        totalMessages:     m.totalMessages,
        conversationCount: m.conversationCount,
        trend:             trend,
        lastSeverity:      m.lastSeverity,
        peakSeverity:      m.peakSeverity,
        topTriggers:       topTriggers,
        topCategories:     topCategories,
        successfulMethods: m.successfulMethods,
        recentTopics:      m.recentTopics.slice(0, 5),
        progressNotes:     m.progressNotes.slice(-3),
        isReturningUser:   m.totalMessages > 3,
        coachingStyle:     m.coachingStyle,
        preferredPersona:  m.preferredPersona,
        lastActive:        m.lastActive
      };
    },

    // Set coaching preferences
    setPreference: function (key, value) {
      var m = this._load();
      m[key] = value;
      this._save();
    },

    // Clear memory (on logout)
    clear: function () {
      this._cache = this._empty();
      try { localStorage.removeItem(MEMORY_KEY); } catch (e) {}
    }
  };

  // ============================================================
  // SECTION 7 — PATTERN TRACKER
  // Detects recurring behavioral/emotional patterns
  // ============================================================
  var PatternTracker = {
    detect: function (memoryContext) {
      var patterns = [];
      var cats = memoryContext.topCategories;
      var trend = memoryContext.trend;
      var msgs = memoryContext.totalMessages;

      // Recurring anxiety pattern
      if (cats[0] === 'anxiety' && (memoryContext.categoryFrequency || {}).anxiety >= 3) {
        patterns.push({
          key: 'recurring_anxiety',
          label: 'Recurring Anxiety Pattern',
          description: 'Anxiety is your most frequently discussed topic.',
          intervention: 'cbt_worry_schedule',
          severity: 'moderate'
        });
      }

      // Worsening trend
      if (trend === 'worsening') {
        patterns.push({
          key: 'worsening_trend',
          label: 'Worsening Emotional Trend',
          description: 'Your recent sessions show increasing distress scores.',
          intervention: 'priority_triage',
          severity: 'high'
        });
      }

      // Sleep-anxiety co-occurrence
      if (cats.indexOf('sleep') !== -1 && cats.indexOf('anxiety') !== -1) {
        patterns.push({
          key: 'sleep_anxiety_loop',
          label: 'Sleep-Anxiety Loop',
          description: 'Sleep and anxiety are repeatedly appearing together — a classic hyperarousal loop.',
          intervention: 'evening_deactivation',
          severity: 'moderate'
        });
      }

      // Burnout pattern
      if (cats[0] === 'burnout' || (memoryContext.categoryFrequency || {}).burnout >= 2) {
        patterns.push({
          key: 'burnout_risk',
          label: 'Burnout Risk Pattern',
          description: 'Exhaustion and depletion are recurring themes in your sessions.',
          intervention: 'recovery_protocol',
          severity: 'moderate'
        });
      }

      // Cognitive overload loop
      if ((memoryContext.categoryFrequency || {}).cognitive >= 3) {
        patterns.push({
          key: 'cognitive_overload',
          label: 'Cognitive Overload Pattern',
          description: 'Overthinking and racing thoughts appear frequently in your conversations.',
          intervention: 'thought_defusion',
          severity: 'moderate'
        });
      }

      // Progress pattern (positive)
      if (trend === 'improving' && msgs > 5) {
        patterns.push({
          key: 'positive_trajectory',
          label: 'Positive Recovery Trajectory',
          description: 'Your recent sessions show measurably reduced distress. Keep going.',
          intervention: 'progress_reinforce',
          severity: 'low'
        });
      }

      return patterns;
    }
  };

  // ============================================================
  // SECTION 8 — PERSONA SELECTOR
  // ============================================================
  var PersonaSelector = {
    select: function (analysisResult, memoryContext) {
      // Crisis override — always calm therapist
      if (analysisResult.riskLevel === 'crisis') return 'compassionate_guide';

      // Returning user with known preference
      if (memoryContext.preferredPersona && memoryContext.totalMessages > 10) {
        return memoryContext.preferredPersona;
      }

      // Use dominant persona from semantic analysis
      return analysisResult.dominantPersona || 'compassionate_guide';
    }
  };

  // ============================================================
  // SECTION 9 — RESPONSE GUARD (repetition prevention)
  // ============================================================
  var ResponseGuard = {
    _used: [],

    hasUsed: function (interventionKey) {
      return this._used.indexOf(interventionKey) !== -1;
    },

    markUsed: function (interventionKey) {
      if (this._used.indexOf(interventionKey) === -1) {
        this._used.push(interventionKey);
      }
      // Keep last 8 only
      if (this._used.length > 8) this._used.shift();
    },

    // Pick a non-repeated intervention from ranked list
    pickIntervention: function (primaryKey, analysisResult) {
      if (!this.hasUsed(primaryKey)) {
        this.markUsed(primaryKey);
        return primaryKey;
      }
      // Pick next-best from intervention weights
      var weights = analysisResult.interventionWeights || {};
      var ranked = Object.keys(weights).sort(function (a, b) { return weights[b] - weights[a]; });
      for (var i = 0; i < ranked.length; i++) {
        if (!this.hasUsed(ranked[i])) {
          this.markUsed(ranked[i]);
          return ranked[i];
        }
      }
      // Fallback: use primary regardless
      return primaryKey;
    },

    reset: function () { this._used = []; }
  };

  // ============================================================
  // SECTION 10 — RESPONSE SYNTHESIZER
  // The core response composer. Assembles all intelligence signals
  // into a coherent, empathetic, non-repetitive response.
  // ============================================================
  var ResponseSynthesizer = {

    _pick: function (arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    },

    // Generate a memory-aware personalization note
    _memoryNote: function (ctx) {
      if (!ctx.isReturningUser) return '';
      var lines = [];

      if (ctx.trend === 'improving') {
        lines.push('<div style="padding:10px 14px;background:rgba(39,174,96,0.08);border-left:3px solid #27ae60;border-radius:6px;font-size:0.82rem;margin-bottom:12px">📈 <strong>I\'ve noticed:</strong> Your recent sessions show a positive trend — your distress scores have been lower. That\'s real progress.</div>');
      } else if (ctx.trend === 'worsening') {
        lines.push('<div style="padding:10px 14px;background:rgba(231,76,60,0.08);border-left:3px solid #e74c3c;border-radius:6px;font-size:0.82rem;margin-bottom:12px">⚠️ <strong>Pattern noticed:</strong> This is the ' + ctx.totalMessages + 'th time we\'ve worked on this together. The pattern is consistent — let\'s be more systematic today.</div>');
      }

      if (ctx.successfulMethods.length > 0) {
        var method = INTERVENTIONS[ctx.successfulMethods[0]];
        if (method) {
          lines.push('<div style="padding:10px 14px;background:rgba(212,175,55,0.06);border-left:3px solid rgba(212,175,55,0.4);border-radius:6px;font-size:0.82rem;margin-bottom:12px">💡 <strong>From your history:</strong> ' + method.title + ' has worked well for you before. Worth returning to.</div>');
        }
      }

      if (ctx.topTriggers.length > 0) {
        lines.push('<div style="padding:10px 14px;background:rgba(155,89,182,0.08);border-left:3px solid rgba(155,89,182,0.4);border-radius:6px;font-size:0.82rem;margin-bottom:12px">🔍 <strong>Your pattern:</strong> ' + ctx.topTriggers.slice(0, 3).join(', ') + ' — these are recurring themes in your sessions. We\'re building a targeted approach around them.</div>');
      }

      return lines.join('');
    },

    // Render intervention as HTML card
    _renderIntervention: function (key) {
      var iv = INTERVENTIONS[key];
      if (!iv) return '';
      return '<div style="margin-top:16px;background:rgba(255,255,255,0.03);border:1px solid rgba(212,175,55,0.15);border-radius:12px;padding:16px">'
        + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">'
        + '<span style="font-size:1.3rem">' + iv.icon + '</span>'
        + '<div><div style="font-weight:700;font-size:0.9rem">' + iv.title + '</div>'
        + '<div style="font-size:0.75rem;color:var(--muted,#888)">⏱ ' + iv.duration + '</div></div>'
        + '</div>'
        + '<ol style="margin:0;padding-left:18px;line-height:1.8;font-size:0.84rem">'
        + iv.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('')
        + '</ol>'
        + '<div style="margin-top:12px;padding:10px;background:rgba(255,255,255,0.03);border-radius:8px;font-size:0.78rem;color:var(--muted,#888)">'
        + '<strong>Why this works:</strong> ' + iv.cbtNote + '</div></div>';
    },

    // Render persona badge
    _renderPersonaBadge: function (personaKey) {
      var p = PERSONAS[personaKey];
      if (!p) return '';
      return '<div style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;background:rgba(212,175,55,0.08);border:1px solid rgba(212,175,55,0.2);border-radius:20px;font-size:0.73rem;color:var(--muted,#888);margin-bottom:12px">'
        + p.icon + ' ' + p.label + '</div>';
    },

    // Render emotional state badge
    _renderStateBadge: function (classification) {
      return '<div style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;background:rgba(255,255,255,0.04);border-radius:20px;font-size:0.73rem;margin-bottom:8px">'
        + '<span>' + classification.emotionalIcon + '</span>'
        + '<span style="color:' + classification.emotionalColor + ';font-weight:600">' + classification.emotionalLabel + '</span>'
        + '<span style="color:var(--muted,#888)">· Severity ' + classification.severityScore + '/10</span>'
        + '</div>';
    },

    // Render progress bar
    _progressBar: function (value, color) {
      color = color || 'var(--gold,#D4AF37)';
      return '<div style="background:rgba(255,255,255,0.06);border-radius:6px;overflow:hidden;height:6px;margin:4px 0">'
        + '<div style="width:' + value + '%;background:' + color + ';height:6px;border-radius:6px;transition:width 0.8s ease"></div>'
        + '</div>';
    },

    /**
     * MAIN SYNTHESIS FUNCTION
     * Assembles the full response from all intelligence signals.
     */
    synthesize: function (userText, analysisResult, classification, memoryContext, personaKey, interventionKey) {
      var persona = PERSONAS[personaKey] || PERSONAS.compassionate_guide;
      var intervention = INTERVENTIONS[interventionKey];
      var patterns = PatternTracker.detect(memoryContext);
      var self = this;

      var html = '<div style="font-size:0.85rem;line-height:1.75">';

      // ── 1. Persona badge ───────────────────────────────────
      html += self._renderPersonaBadge(personaKey);

      // ── 2. Emotional state badge ───────────────────────────
      html += self._renderStateBadge(classification);

      // ── 3. Opener (persona-matched) ────────────────────────
      html += '<div style="margin:10px 0 14px">' + self._pick(persona.openers) + '</div>';

      // ── 4. Memory-aware personalization note ───────────────
      html += self._memoryNote(memoryContext);

      // ── 5. Detected pattern note ──────────────────────────
      if (analysisResult.triggers.length > 0) {
        html += '<div style="margin-bottom:14px">'
          + self._pick(persona.bridges) + ' <strong>'
          + (intervention ? intervention.title : 'a targeted approach')
          + '</strong> — specifically designed for '
          + classification.emotionalLabel.toLowerCase() + '.'
          + '</div>';
      }

      // ── 6. Intervention card ───────────────────────────────
      if (intervention) {
        html += self._renderIntervention(interventionKey);
      }

      // ── 7. Pattern insights (if recurring) ────────────────
      if (patterns.length > 0 && memoryContext.totalMessages > 3) {
        var p = patterns[0];
        html += '<div style="margin-top:14px;padding:12px 14px;background:rgba(52,73,94,0.3);border-radius:10px;font-size:0.82rem">'
          + '<strong>🔍 Pattern Detected: ' + p.label + '</strong><br>'
          + '<span style="color:var(--muted,#888)">' + p.description + '</span></div>';
      }

      // ── 8. Recovery metrics ────────────────────────────────
      if (memoryContext.totalMessages > 1) {
        var stabilityPct = Math.max(10, 100 - (analysisResult.severityScore * 9));
        var trendColor = memoryContext.trend === 'improving' ? '#27ae60'
                       : memoryContext.trend === 'worsening' ? '#e74c3c' : '#f39c12';
        html += '<div style="margin-top:14px;padding:12px 14px;background:rgba(255,255,255,0.03);border-radius:10px">'
          + '<div style="font-size:0.73rem;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--muted,#888);margin-bottom:8px">Recovery Signals</div>'
          + '<div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:4px">'
          + '<span>Nervous System Stability</span><span>' + stabilityPct + '%</span></div>'
          + self._progressBar(stabilityPct)
          + '<div style="margin-top:8px;font-size:0.78rem;color:' + trendColor + '">'
          + (memoryContext.trend === 'improving' ? '↑ Improving trend across ' + memoryContext.totalMessages + ' sessions'
           : memoryContext.trend === 'worsening' ? '↓ Pattern escalating — increased support recommended'
           : '→ Stable · Session ' + memoryContext.totalMessages)
          + '</div></div>';
      }

      // ── 9. Closer (persona-matched) ────────────────────────
      html += '<div style="margin-top:14px;font-style:italic;color:var(--muted,#888);font-size:0.82rem">'
        + self._pick(persona.closers) + '</div>';

      // ── 10. Effectiveness feedback ─────────────────────────
      html += '<div style="margin-top:14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">'
        + '<span style="font-size:0.75rem;color:var(--muted,#888)">Was this helpful?</span>'
        + [1,2,3,4,5].map(function (n) {
            return '<button onclick="AC_IE.recordFeedback(\'' + interventionKey + '\',' + n + ',this)" '
              + 'style="background:none;border:1px solid rgba(255,255,255,0.12);border-radius:6px;color:var(--muted,#888);'
              + 'padding:3px 8px;font-size:0.75rem;cursor:pointer;transition:all 0.2s">'
              + n + '★</button>';
          }).join('')
        + '</div>';

      html += '</div>';
      return html;
    },

    // Crisis-only response (bypasses normal flow)
    synthesizeCrisis: function () {
      var iv = INTERVENTIONS.crisis_protocol;
      return '<div style="font-size:0.85rem;line-height:1.75">'
        + '<div style="padding:14px;background:rgba(255,68,68,0.08);border:1px solid rgba(255,68,68,0.25);border-radius:10px;margin-bottom:14px">'
        + '<strong>💙 I\'m here with you right now.</strong></div>'
        + '<div style="margin-bottom:14px">What you\'ve shared matters. Please reach out to someone immediately.</div>'
        + '<div style="background:rgba(255,255,255,0.03);border-radius:12px;padding:16px">'
        + '<div style="font-weight:700;margin-bottom:10px">' + iv.icon + ' ' + iv.title + '</div>'
        + '<ul style="margin:0;padding-left:18px;line-height:2;font-size:0.9rem">'
        + iv.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('')
        + '</ul></div>'
        + '<div style="margin-top:14px;color:var(--muted,#888);font-size:0.82rem">'
        + iv.cbtNote + '</div></div>';
    }
  };

  // ============================================================
  // SECTION 11 — DECISION LOGGER
  // Logs every AI decision for transparency + analytics
  // ============================================================
  var DecisionLogger = {
    _log: [],

    record: function (entry) {
      entry.ts = new Date().toISOString();
      this._log.push(entry);
      if (this._log.length > 100) this._log.shift();
      console.log('[AC_IE] Decision:', JSON.stringify({
        emotion:      entry.emotionLabel,
        severity:     entry.severityScore,
        risk:         entry.riskLevel,
        persona:      entry.persona,
        intervention: entry.intervention,
        confidence:   entry.confidenceScore
      }));
    },

    getLast: function (n) {
      return this._log.slice(-( n || 10));
    }
  };

  // ============================================================
  // SECTION 12 — ADAPTIVE LEARNER
  // Adjusts preferences based on feedback and engagement
  // ============================================================
  var AdaptiveLearner = {
    recordFeedback: function (interventionKey, rating, personaKey) {
      MemoryEngine.recordEffectiveness(interventionKey, rating);
      if (rating >= 4 && personaKey) {
        MemoryEngine.setPreference('preferredPersona', personaKey);
      }
      console.log('[AC_IE] Feedback recorded — intervention:', interventionKey, 'rating:', rating);
    }
  };

  // ============================================================
  // SECTION 13 — MAIN INTELLIGENCE ENGINE
  // Orchestrates all modules into a single pipeline
  // ============================================================
  var IntelligenceEngine = {

    // Last decision cache (for feedback recording)
    _lastDecision: null,

    /**
     * PRIMARY ENTRY POINT
     * processInput(userText) → HTML response string
     */
    processInput: function (userText) {
      // 1. Semantic analysis
      var analysis = SemanticAnalyzer.analyze(userText);

      // 2. Emotion classification
      var classification = EmotionClassifier.classify(analysis);

      // 3. Record to memory
      MemoryEngine.recordState(analysis, userText);

      // 4. Get memory context
      var ctx = MemoryEngine.getContext();

      // 5. Crisis override — skip normal pipeline
      if (analysis.riskLevel === 'crisis') {
        DecisionLogger.record({
          emotionLabel:    classification.emotionalLabel,
          severityScore:   analysis.severityScore,
          riskLevel:       'crisis',
          persona:         'compassionate_guide',
          intervention:    'crisis_protocol',
          confidenceScore: 1.0
        });
        return ResponseSynthesizer.synthesizeCrisis();
      }

      // 6. Select persona
      var persona = PersonaSelector.select(analysis, ctx);

      // 7. Select intervention (with repetition guard)
      var intervention = ResponseGuard.pickIntervention(
        analysis.dominantIntervention, analysis
      );

      // 8. Log decision
      var confidenceScore = classification.confidenceScore;
      DecisionLogger.record({
        emotionLabel:    classification.emotionalLabel,
        severityScore:   analysis.severityScore,
        riskLevel:       analysis.riskLevel,
        persona:         persona,
        intervention:    intervention,
        confidenceScore: confidenceScore
      });

      // 9. Cache last decision
      this._lastDecision = {
        persona:         persona,
        intervention:    intervention,
        analysis:        analysis,
        classification:  classification
      };

      // 10. Synthesize response
      return ResponseSynthesizer.synthesize(
        userText, analysis, classification, ctx, persona, intervention
      );
    },

    /**
     * FALLBACK — generates a response when no triggers are detected
     */
    generateGeneralResponse: function (userText, messageCount) {
      var ctx = MemoryEngine.getContext();

      var generalOpeners = [
        'I hear you. Tell me more about what\'s going on.',
        'Thanks for sharing that. What feels most pressing for you right now?',
        'I\'m here. What would be most helpful to explore together?',
        'Understood. Let\'s work through this together.',
        'What\'s the biggest thing on your mind right now?'
      ];

      var returnUserNote = ctx.isReturningUser
        ? '<div style="padding:8px 12px;background:rgba(212,175,55,0.06);border-radius:8px;font-size:0.8rem;margin-bottom:10px;color:var(--muted,#888)">Session ' + (ctx.conversationCount + 1) + ' · ' + ctx.totalMessages + ' messages in your history</div>'
        : '';

      return '<div style="font-size:0.85rem;line-height:1.75">'
        + returnUserNote
        + '<div style="margin-bottom:12px">' + generalOpeners[messageCount % generalOpeners.length] + '</div>'
        + '<div style="font-size:0.82rem;color:var(--muted,#888)">You can describe how you\'re feeling, what\'s worrying you, or what you\'d like support with. I\'ll tailor my response to you specifically.</div>'
        + '</div>';
    }
  };

  // ============================================================
  // SECTION 14 — PUBLIC API
  // window.AC_IE — accessible by the coach UI and phase scripts
  // ============================================================
  global.AC_IE = {
    // Core
    processInput:      function (text) { return IntelligenceEngine.processInput(text); },
    generalResponse:   function (text, n) { return IntelligenceEngine.generateGeneralResponse(text, n || 0); },

    // Analysis utilities
    analyze:           function (text) { return SemanticAnalyzer.analyze(text); },
    classify:          function (text) { return EmotionClassifier.classify(SemanticAnalyzer.analyze(text)); },
    quickSeverity:     function (text) { return SemanticAnalyzer.quickScore(text); },

    // Memory
    memory:            MemoryEngine,
    getContext:        function ()     { return MemoryEngine.getContext(); },
    newConversation:   function ()     { MemoryEngine.newConversation(); ResponseGuard.reset(); },

    // Feedback (called from response HTML buttons)
    recordFeedback: function (interventionKey, rating, btn) {
      var lastDecision = IntelligenceEngine._lastDecision;
      AdaptiveLearner.recordFeedback(interventionKey, rating, lastDecision && lastDecision.persona);
      // Update button UI
      if (btn) {
        var parent = btn.parentNode;
        if (parent) {
          parent.innerHTML = '<span style="font-size:0.75rem;color:var(--gold,#D4AF37)">✓ Feedback recorded — thank you</span>';
        }
      }
    },

    // Decision logs
    getDecisionLog:    function (n) { return DecisionLogger.getLast(n); },

    // Pattern detection
    detectPatterns:    function () { return PatternTracker.detect(MemoryEngine.getContext()); },

    // Intervention library access
    getIntervention:   function (key) { return INTERVENTIONS[key] || null; },
    getAllInterventions: function ()   { return INTERVENTIONS; },

    // Reset (logout)
    reset: function () {
      MemoryEngine.clear();
      ResponseGuard.reset();
      IntelligenceEngine._lastDecision = null;
      console.log('[AC_IE] Engine reset');
    },

    // Version
    version: '1.0.0'
  };

  console.log('[AC_IE] Intelligence Engine v1.0 initialized');

})(window);
