
/* Cybersharks Lessons: Shared depth-independent loader. */
(() => {
    'use strict';

    const currentScript = document.currentScript;

    if (!currentScript) {
        console.error('Cybersharks lesson loader: Script URL unavailable.');
        return;
    }

    // Resolve paths relative to this loader's actual location.
    // Example:
    // /cybersharksedu/assets/lessons/loader.js
    const frameworkRoot = new URL('./', currentScript.src);

    // Move from /assets/lessons/ to the website root.
    const siteRoot = new URL('../../', frameworkRoot);

    window.CYBERSHARKS_SITE_ROOT = siteRoot.href;

    // Load the shared lesson stylesheet.
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL(
        'assets/lessons/lesson.css',
        siteRoot
    ).href;

    document.head.append(stylesheet);

    // Load the shared lesson renderer.
    function loadLesson() {
        const script = document.createElement('script');

        script.src = new URL(
            'assets/lessons/lesson.js',
            siteRoot
        ).href;

        script.onerror = () => {
            console.error(
                'Cybersharks: Unable to load lesson renderer:',
                script.src
            );
        };

        document.head.append(script);
    }

    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            loadLesson,
            { once: true }
        );
    } else {
        loadLesson();
    }
})();
