<script lang="ts">
  import {
    getLessons,
    getLessonById,
    type Language,
    type Lesson,
  } from "$lib/lessons";
  import { browser } from "$app/environment";
  import confetti from "canvas-confetti";
  import { onMount } from "svelte";

  const STORAGE_KEY_LANGUAGE = "homrow-v1-language";
  const STORAGE_KEY_LESSON_ID = "homrow-v1-lesson-id";
  const LEGACY_STORAGE_KEY_LANGUAGE = "homrow-language";
  const LEGACY_STORAGE_KEY_LESSON_ID = "homrow-lesson-id";

  function readStorage(key: string): string | null {
    if (!browser) return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key: string, value: string) {
    if (!browser) return;
    try {
      localStorage.setItem(key, value);
    } catch {
      // Storage may be unavailable, full, or blocked in private mode.
    }
  }

  const languages: Language[] = ["en", "th"];

  let selectedLanguage = $state<Language>("en");
  let lessons = $state<Lesson[]>(getLessons("en"));
  let selectedLesson = $state<Lesson>(getLessons("en")[0]);
  let userInput = $state("");

  let isStarted = $state(false);
  let isFinished = $state(false);
  let shuffleKey = $state(0);

  let currentCharIndex = $derived(userInput.length);
  let isCorrect = $derived(
    (index: number) => userInput[index] === currentContent[index],
  );

  let currentContent = $derived.by(() => {
    void shuffleKey;
    const words = selectedLesson.words?.split(" ");
    if (!words) return selectedLesson.content;
    const shuffled = [...words].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 10);
    selected.sort((a, b) => a.length - b.length);
    return selectedLesson.content + " " + selected.join(" ");
  });

  type CharCluster = {
    start: number;
    chars: string[];
    standaloneMark: boolean;
  };
  const THAI_COMBINING_MARK = /[\u0E31\u0E33\u0E34-\u0E3A\u0E47-\u0E4E]/;

  function splitIntoClusters(text: string): CharCluster[] {
    const clusters: CharCluster[] = [];

    for (let index = 0; index < text.length; index++) {
      const char = text[index];
      const previous = clusters[clusters.length - 1];
      const isCombiningMark = THAI_COMBINING_MARK.test(char);

      // Keep Thai combining marks (vowels, tone marks) in the same inline-block
      // as their base consonant so they stack and position correctly.
      if (
        previous &&
        isCombiningMark &&
        !/\s/.test(previous.chars[0]) &&
        !THAI_COMBINING_MARK.test(previous.chars[0])
      ) {
        previous.chars.push(char);
        continue;
      }

      clusters.push({
        start: index,
        chars: [char],
        standaloneMark: isCombiningMark && char !== "\u0E33",
      });
    }

    return clusters;
  }

  let clusters = $derived(splitIntoClusters(currentContent));
  let titleClusters = $derived(splitIntoClusters(selectedLesson.title));

  type WordGroup = { clusters: CharCluster[] };
  let wordGroups = $derived.by(() => {
    const groups: WordGroup[] = [];

    // Break lines at word boundaries (including Thai word segmentation)
    // instead of splitting words between individual character spans.
    if (typeof Intl.Segmenter === "function") {
      const segmenter = new Intl.Segmenter(
        selectedLanguage === "th" ? "th" : "en",
        { granularity: "word" },
      );
      let clusterIndex = 0;

      for (const segment of segmenter.segment(currentContent)) {
        const segmentEnd = segment.index + segment.segment.length;
        const segmentClusters: CharCluster[] = [];

        while (
          clusterIndex < clusters.length &&
          clusters[clusterIndex].start < segmentEnd
        ) {
          segmentClusters.push(clusters[clusterIndex]);
          clusterIndex++;
        }

        if (segmentClusters.length === 0) continue;

        const isOnlySpaces = segmentClusters.every(
          (cluster) =>
            cluster.chars.length === 1 && cluster.chars[0] === " ",
        );

        if (
          groups.length > 0 &&
          (isOnlySpaces || !segment.isWordLike)
        ) {
          groups[groups.length - 1].clusters.push(...segmentClusters);
        } else {
          groups.push({ clusters: segmentClusters });
        }
      }

      return groups;
    }

    let current: CharCluster[] = [];

    for (const cluster of clusters) {
      const isSpace =
        cluster.chars.length === 1 && cluster.chars[0] === " ";

      current.push(cluster);

      if (isSpace) {
        groups.push({ clusters: current });
        current = [];
      }
    }

    if (current.length > 0) {
      groups.push({ clusters: current });
    }

    return groups;
  });

  function loadFromStorage() {
    if (!browser) return;

    const savedLanguage =
      readStorage(STORAGE_KEY_LANGUAGE) ??
      readStorage(LEGACY_STORAGE_KEY_LANGUAGE);
    const savedLessonId =
      readStorage(STORAGE_KEY_LESSON_ID) ??
      readStorage(LEGACY_STORAGE_KEY_LESSON_ID);

    const language: Language =
      savedLanguage === "en" || savedLanguage === "th"
        ? savedLanguage
        : "en";

    const loadedLessons = getLessons(language);
    selectedLanguage = language;
    lessons = loadedLessons;

    if (savedLessonId) {
      const lesson = getLessonById(language, savedLessonId);
      selectedLesson = lesson ?? loadedLessons[0];
    } else {
      selectedLesson = loadedLessons[0];
    }

    // Persist validated values to the current storage keys.
    saveToStorage();
  }

  function saveToStorage() {
    writeStorage(STORAGE_KEY_LANGUAGE, selectedLanguage);
    writeStorage(STORAGE_KEY_LESSON_ID, selectedLesson.id);
  }

  function switchLanguage(language: Language) {
    selectedLanguage = language;
    lessons = getLessons(language);
    selectedLesson = lessons[0];
    resetLesson();
    saveToStorage();
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      resetLesson();
      return;
    }

    // Handle navigation shortcuts
    if (event.key === "ArrowLeft") {
      const currentIndex = lessons.findIndex((l) => l.id === selectedLesson.id);
      if (currentIndex > 0) {
        event.preventDefault();
        selectLesson(lessons[currentIndex - 1]);
      }
      return;
    }

    if (event.key === "ArrowRight") {
      const currentIndex = lessons.findIndex((l) => l.id === selectedLesson.id);
      if (currentIndex < lessons.length - 1) {
        event.preventDefault();
        selectLesson(lessons[currentIndex + 1]);
      }
      return;
    }

    // Handle keyboard shortcuts
    if (event.key === "Tab") {
      event.preventDefault();
      selectLesson(selectedLesson);
      return;
    }

    // Handle backspace
    if (event.key === "Backspace") {
      if (userInput.length > 0) {
        userInput = userInput.slice(0, -1);
      }
      event.preventDefault();
      return;
    }

    // Ignore modifier keys
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    // Ignore non-character keys
    if (event.key.length !== 1) return;

    // Get the expected character
    const expectedChar = currentContent[userInput.length];

    // Stop if we've reached the end
    if (!expectedChar) return;

    // Add the character (allow typing even if wrong for better UX)
    userInput += event.key;

    // Check if lesson is completed
    if (userInput.length === currentContent.length) {
      finishLesson();
    }

    event.preventDefault();
  }

  function playSuccessMelody() {
    if (!browser) return;

    const audioContext = new (window.AudioContext ||
      (window as any).webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 (C major chord arpeggio)
    const duration = 0.15;

    notes.forEach((freq, index) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = freq;
      oscillator.type = "sine";

      const startTime = audioContext.currentTime + index * duration;
      const endTime = startTime + duration;

      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, endTime);

      oscillator.start(startTime);
      oscillator.stop(endTime);
    });
  }

  function triggerConfetti() {
    if (!browser) return;
    confetti();
  }

  function finishLesson() {
    isFinished = true;
    playSuccessMelody();
    triggerConfetti();
  }

  function resetLesson() {
    userInput = "";
    isStarted = false;
    isFinished = false;
    shuffleKey++;
  }

  function selectLesson(lesson: Lesson) {
    selectedLesson = lesson;
    resetLesson();
    saveToStorage();
  }

  onMount(() => {
    loadFromStorage();
    window.addEventListener("keydown", handleKeydown);

    return () => {
      window.removeEventListener("keydown", handleKeydown);
    };
  });
</script>

<div
  class="bg-white p-8 flex flex-col justify-center md:min-h-dvh pb-30"
  class:font-thai={selectedLanguage === "th"}
>
  <div class="max-w-3xl px-8 mx-auto">
    <!-- Main Typing Area -->
    <div class="">
      <div class="text-center">
        <h3
          class="text-2xl text-gray-900 mb-2"
          class:font-mono={selectedLanguage === "en"}
        >{#each titleClusters as cluster}{#if cluster.standaloneMark}<span
              class="inline-block"><span class="text-white">◌</span><span
                class="inline-block">{cluster.chars.join("")}</span></span
            >{:else}{cluster.chars.join("")}{/if}{/each}</h3>
        <div class="flex gap-2 justify-center mt-4">
          {#each lessons as lesson, index}
            <button
              onclick={() => selectLesson(lesson)}
              aria-label="Lesson {index + 1}"
              class="w-4.5 h-2.5 outline-0 rounded-full transition-colors bg-gray-200 cursor-pointer
                   {selectedLesson.id === lesson.id
                ? 'bg-green-600!'
                : 'hover:border-gray-300'}"
            >
            </button>
          {/each}
        </div>
      </div>

      <!-- Target Text Display -->

      <div
        class="my-16 bg-white text-center text-4xl leading-relaxed relative cursor-text transition-all outline-0"
        class:font-mono={selectedLanguage == "en"}
        role="textbox"
        tabindex="0"
      >
        {#each wordGroups as group}
          <span class="inline-block whitespace-nowrap">
            {#each group.clusters as cluster}
              {@const isSpace =
                cluster.chars.length === 1 && cluster.chars[0] === " "}
              <span
                class="relative transition-all duration-150 inline-block {selectedLanguage ===
                'th'
                  ? isSpace
                    ? 'min-w-[1em]'
                    : !cluster.standaloneMark
                      ? 'min-w-[0.8em] text-center'
                      : ''
                  : ''}"
                class:whitespace-pre={isSpace}
                class:w-4={isSpace}
                class:mx-1={cluster.standaloneMark}
              >
                {#each cluster.chars as char, offset}
                  {@const index = cluster.start + offset}
                  {@const isAlone =
                    currentContent[index - 1] === " " &&
                    currentContent[index + 1] === " "}
                  <span
                    class="transition-all duration-150"
                    class:text-green-600={index < userInput.length &&
                      isCorrect(index)}
                    class:bg-red-100={index < userInput.length &&
                      !isCorrect(index)}
                    class:text-gray-400={index > currentCharIndex ||
                      isFinished}
                    class:font-mono={selectedLanguage === "en" &&
                      char !== currentContent[index + 1] &&
                      char !== currentContent[index - 1] &&
                      !isAlone}
                    >{#if cluster.standaloneMark}<span class="text-white"
                          >◌</span
                        ><span class="inline-block">{char}</span
                        >{:else}{char}{/if}</span
                    >
                {/each}
                {#if cluster.start <= currentCharIndex &&
                  currentCharIndex < cluster.start + cluster.chars.length &&
                  !isFinished}
                  <span
                    class="absolute right-0 top-0 bottom-0 min-w-3 w-full bg-gray-500/20 animate-pulse"
                    style="animation: blink 1s infinite;"
                  ></span>
                {/if}
              </span>
            {/each}
          </span>
        {/each}
      </div>

      <style>
        @keyframes blink {
          0%,
          50% {
            opacity: 1;
          }
          51%,
          100% {
            opacity: 0;
          }
        }
      </style>

      <!-- Focus Indicator -->
      <div class="mb-4 flex justify-center gap-8 items-center flex-wrap">
        <div class="flex gap-2">
          <div>Restart</div>
          <button
            onclick={resetLesson}
            class="text-gray-600 cursor-pointer flex items-center gap-1 outline-0"
          >
            <kbd
              class="px-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded mx-1"
              >ESC</kbd
            >
          </button>
        </div>

        <div class="flex gap-2">
          <div class="mr-2">Prev / Next Lesson</div>
          <button
            onclick={() => {
              const currentIndex = lessons.findIndex(
                (l) => l.id === selectedLesson.id,
              );
              if (currentIndex > 0) selectLesson(lessons[currentIndex - 1]);
            }}
            class="text-gray-600 cursor-pointer flex items-center gap-1 outline-0"
          >
            <kbd
              class="px-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded"
              >←</kbd
            >
          </button>
          <button
            onclick={() => {
              const currentIndex = lessons.findIndex(
                (l) => l.id === selectedLesson.id,
              );
              if (currentIndex < lessons.length - 1)
                selectLesson(lessons[currentIndex + 1]);
            }}
            class="text-gray-600 cursor-pointer flex items-center gap-1 outline-0"
          >
            <kbd
              class="px-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded"
              >→</kbd
            >
          </button>
        </div>
      </div>

      <!-- Language Selector -->
      <div class="mt-6">
        <div class="flex gap-2 justify-center">
          <div class="mr-2">Lesson</div>
          {#each languages as lang}
            <button
              onclick={() => switchLanguage(lang)}
              class="px-2 rounded cursor-pointer bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300 uppercase {selectedLanguage ===
              lang
                ? 'bg-green-600! text-white border-0'
                : ''}"
            >
              {lang}
            </button>
          {/each}
        </div>
      </div>
      <div class="flex justify-center">
        <a
          href="https://cookiecode.app"
          class=" text-center mt-10 text-gray-500"
        >
          Made by CookieCode
        </a>
      </div>
    </div>
  </div>
</div>
