
(function () {
  'use strict';

  var U = window.UNI;

  var $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };

  var $$ = function (selector, root) {
    return Array.prototype.slice.call(
      (root || document).querySelectorAll(selector)
    );
  };

  if (!U) {
    console.error('Website content could not be loaded. Check js/content.js.');
    return;
  }

  /* STORAGE */
  var store = {
    get: function (key, fallback) {
      try {
        var value = localStorage.getItem('lu_' + key);
        return value === null ? fallback : JSON.parse(value);
      } catch (error) {
        return fallback;
      }
    },

    set: function (key, value) {
      try {
        localStorage.setItem('lu_' + key, JSON.stringify(value));
      } catch (error) {
        // The website can still work without local storage.
      }
    }
  };

  var root = document.documentElement;
  var theme = document.body.dataset.theme || '';
  var calm = /loud|tired/.test(theme);

  var mobile = window.matchMedia('(max-width:820px)').matches;
  var fine = window.matchMedia('(pointer:fine)').matches;
  var systemReduced = window.matchMedia(
    '(prefers-reduced-motion:reduce)'
  ).matches;

  var savedMotion = store.get('motion', null);
  var mode = savedMotion || (systemReduced ? 'reduced' : 'full');

  root.dataset.motion = mode;

  if (savedMotion) {
    root.dataset.user = '1';
  }

  var cols = [
    '#f2d4d4',
    '#d9a5ab',
    '#f6e1e6',
    '#d3e0b4',
    '#c9dff0',
    '#efdcb8',
    '#d6cbe6',
    '#f6d6bf'
  ];

  function rnd(min, max) {
    return min + Math.random() * (max - min);
  }

  /* PETALS */

  function petal() {
    var p = document.createElement('span');
    var size = rnd(9, 18);

    p.className = 'petal';

    p.style.cssText =
      'left:' + rnd(0, 100) + 'vw;' +
      'width:' + size + 'px;' +
      'height:' + size * 0.8 + 'px;' +
      'background:' + cols[Math.random() * cols.length | 0] + ';' +
      '--dx:' + rnd(-70, 70) + 'px;' +
      'animation-duration:' + rnd(12, 26) + 's';

    p.addEventListener('animationend', function () {
      p.remove();
    });

    document.body.appendChild(p);
  }

  var rainTimer;

  function rain() {
    clearInterval(rainTimer);

    $$('.petal').forEach(function (p) {
      p.remove();
    });

    var motion = root.dataset.motion;

    if (motion === 'minimal') {
      return;
    }

    var count = motion === 'reduced' ? 4 : (mobile ? 7 : 12);

    if (calm) {
      count = Math.ceil(count / 2);
    }

    for (var i = 0; i < count; i++) {
      setTimeout(petal, i * 600);
    }

    rainTimer = setInterval(
      petal,
      (motion === 'reduced' ? 4 : 1.6) *
        1000 *
        (calm ? 1.6 : 1) *
        (mobile ? 1.4 : 1)
    );
  }

  rain();

  /* PETAL BURST */

  function burst(element, count) {
    if (!element || root.dataset.motion === 'minimal') {
      return;
    }

    count = Math.min(
      count || (mobile ? 14 : 24),
      root.dataset.motion === 'reduced' ? 8 : 40
    );

    var rect = element.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;

    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      var size = rnd(8, 15);

      p.className = 'petal';

      p.style.cssText =
        'top:' + y + 'px;' +
        'left:' + x + 'px;' +
        'width:' + size + 'px;' +
        'height:' + size * 0.8 + 'px;' +
        'background:' + cols[i % cols.length] + ';' +
        'animation:none;' +
        'z-index:200';

      document.body.appendChild(p);

      var angle = rnd(0, 6.28);
      var distance = rnd(50, 170);

      p.animate(
        [
          {
            transform: 'translate(0,0) rotate(0)',
            opacity: 1
          },
          {
            transform:
              'translate(' +
              Math.cos(angle) * distance +
              'px,' +
              (Math.sin(angle) * distance - 40) +
              'px) rotate(' +
              rnd(90, 300) +
              'deg)',
            opacity: 1,
            offset: 0.45
          },
          {
            transform:
              'translate(' +
              Math.cos(angle) * distance * 1.2 +
              'px,' +
              (Math.sin(angle) * distance + 240) +
              'px) rotate(500deg)',
            opacity: 0
          }
        ],
        {
          duration: rnd(1800, 2800),
          easing: 'ease-out'
        }
      ).onfinish = function () {
        this.effect.target.remove();
      };
    }
  }

  /* CURSOR EFFECT */

  if (fine && !systemReduced) {
    var glow = document.createElement('div');
    glow.className = 'glow';
    document.body.appendChild(glow);

    var lastCursorEffect = 0;

    window.addEventListener('pointermove', function (event) {
      if (root.dataset.motion !== 'full') {
        glow.style.display = 'none';
        return;
      }

      glow.style.display = '';
      glow.style.transform =
        'translate(' + event.clientX + 'px,' +
        event.clientY + 'px)';

      var now = Date.now();

      if (now - lastCursorEffect > 140) {
        lastCursorEffect = now;

        var p = document.createElement('span');
        p.className = 'petal';

        p.style.cssText =
          'top:' + event.clientY + 'px;' +
          'left:' + event.clientX + 'px;' +
          'width:8px;' +
          'height:6px;' +
          'background:' + cols[now % 8] + ';' +
          'z-index:59;' +
          'animation:none';

        document.body.appendChild(p);

        p.animate(
          [
            {
              transform: 'translate(0,0)',
              opacity: 0.8
            },
            {
              transform:
                'translate(' +
                rnd(-20, 20) +
                'px,40px) rotate(160deg)',
              opacity: 0
            }
          ],
          { duration: 900 }
        ).onfinish = function () {
          p.remove();
        };
      }

      glow.classList.toggle(
        'big',
        !!event.target.closest('a,button,label,summary')
      );
    });
  }

  /* REVEAL ANIMATIONS */

  var io = 'IntersectionObserver' in window
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 })
    : null;

  $$('.reveal').forEach(function (element) {
    if (io) {
      io.observe(element);
    } else {
      element.classList.add('in');
    }
  });

  /* SCROLL EFFECT */

  window.addEventListener('scroll', function () {
    if (root.dataset.motion === 'full') {
      var y = window.scrollY;

      $$('.cloud').forEach(function (cloud, i) {
        cloud.style.marginTop = (y * (0.04 + i * 0.03)) + 'px';
      });
    }
  }, { passive: true });

  /* NAVIGATION */

  var burger = $('.burger');
  var navList = $('nav ul');

  if (burger && navList) {
    burger.onclick = function () {
      var open = navList.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
    };
  }

  $$('a[href$=".html"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (
        event.metaKey ||
        event.ctrlKey ||
        link.target ||
        root.dataset.motion === 'minimal'
      ) {
        return;
      }

      event.preventDefault();

      document.body.classList.add('leaving');

      setTimeout(function () {
        window.location.href = link.href;
      }, 260);
    });
  });

  window.addEventListener('pageshow', function () {
    document.body.classList.remove('leaving');
  });

  /* MOTION SETTINGS */

  var motionSelect = $('#motion');

  if (motionSelect) {
    motionSelect.value = mode;

    motionSelect.onchange = function () {
      root.dataset.motion = motionSelect.value;
      root.dataset.user = '1';

      store.set('motion', motionSelect.value);
      rain();
    };
  }

  /* MUSIC */

  var musicButton = $('#music');
  var stopButton = $('#mute');

  var audio = null;
  var audioContext = null;
  var musicGain = null;
  var playing = false;
  var muted = store.get('muted', false);

  function makeSoftMusic() {
    var AudioContext =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) {
      return;
    }

    audioContext = new AudioContext();

    musicGain = audioContext.createGain();
    musicGain.gain.value = 0;
    musicGain.connect(audioContext.destination);

    var filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    filter.connect(musicGain);

    [130.8, 196, 261.6, 329.6].forEach(function (frequency, i) {
      var oscillator = audioContext.createOscillator();
      var gain = audioContext.createGain();
      var lfo = audioContext.createOscillator();
      var lfoGain = audioContext.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.value = 0.12;

      lfo.frequency.value = 0.05 + i * 0.03;
      lfoGain.gain.value = 0.06;

      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);

      oscillator.connect(gain);
      gain.connect(filter);

      oscillator.start();
      lfo.start();
    });
  }

  function setVolume(value) {
    if (audio) {
      audio.volume = value;
    }

    if (musicGain && audioContext) {
      musicGain.gain.linearRampToValueAtTime(
        value * 0.5,
        audioContext.currentTime + 1.5
      );
    }
  }

  function syncMusicButton() {
    if (!musicButton) {
      return;
    }

    musicButton.setAttribute(
      'aria-pressed',
      playing && !muted
    );

    musicButton.textContent = !playing
      ? '♪ Play music'
      : muted
        ? '🔇 Unmute'
        : '♪ Pause';
  }

  function startMusic() {
    if (playing) {
      return;
    }

    playing = true;
    store.set('music', true);

    if (window.Audio) {
      audio = new Audio('assets/ambient.mp3');
      audio.loop = true;
      audio.volume = 0;

      audio.onerror = function () {
        audio = null;

        if (!musicGain) {
          makeSoftMusic();
        }

        setVolume(muted ? 0 : 0.6);
      };

      audio.play()
        .then(function () {
          setVolume(muted ? 0 : 0.6);
        })
        .catch(function () {
          audio = null;

          if (!musicGain) {
            makeSoftMusic();
          }

          setVolume(muted ? 0 : 0.6);
        });
    } else {
      makeSoftMusic();
      setVolume(muted ? 0 : 0.6);
    }

    syncMusicButton();
  }

  if (musicButton) {
    syncMusicButton();

    musicButton.onclick = function () {
      if (!playing) {
        startMusic();
      } else {
        muted = !muted;
        store.set('muted', muted);
        setVolume(muted ? 0 : 0.6);
      }

      syncMusicButton();
    };
  }

  if (stopButton) {
    stopButton.onclick = function () {
      if (audio) {
        audio.pause();
        audio = null;
      }

      if (audioContext) {
        audioContext.close();
        audioContext = null;
        musicGain = null;
      }

      playing = false;
      store.set('music', false);
      syncMusicButton();
    };
  }

  /* REMINDER FLIP CARDS */

  var reminderContainer = $('#reminders');

  if (reminderContainer && Array.isArray(U.reminders)) {
    U.reminders.forEach(function (reminder, i) {
      var button = document.createElement('button');

      button.className = 'flip reveal';
      button.setAttribute('aria-pressed', 'false');
      button.style.setProperty('--c', cols[i % 8] + 'cc');

      button.innerHTML =
        '<span><i><b>' + reminder[0] +
        '</b></i><i>' + reminder[1] +
        '</i></span>';

      button.onclick = function () {
        var pressed =
          button.getAttribute('aria-pressed') !== 'true';

        button.setAttribute('aria-pressed', pressed);

        if (pressed) {
          burst(button, 6);
        }
      };

      reminderContainer.appendChild(button);

      if (io) {
        io.observe(button);
      }

      button.classList.add('in');
    });
  }

  /* HIDDEN FLOWERS */

  var flowerContainer = $('#flowers');

  if (flowerContainer && Array.isArray(U.notes)) {
    var note = $('#note');

    U.notes.forEach(function (message, i) {
      var button = document.createElement('button');

      button.className = 'flower';
      button.style.animationDelay = i * 0.7 + 's';

      button.textContent = [
        '🌷', '🌼', '🌸', '🪻', '🌻', '🌺'
      ][i % 6];

      button.setAttribute(
        'aria-label',
        'Hidden flower ' + (i + 1)
      );

      button.onclick = function () {
        if (note) {
          note.textContent = message;
        }

        burst(button, 6);
      };

      flowerContainer.appendChild(button);
    });
  }

  /* LETTER GARDEN */

  var garden = $('#garden');
  var letterDialog = $('#letter');

  if (
    garden &&
    letterDialog &&
    Array.isArray(U.letters)
  ) {
    var readLetters = store.get('read', {});

    U.letters.forEach(function (letter) {
      var button = document.createElement('button');

      button.className =
        'env reveal in' +
        (readLetters[letter.id] ? ' read' : '');

      button.style.setProperty('--c', letter.color);

      button.setAttribute(
        'aria-label',
        'Open letter: ' + letter.mood
      );

      button.innerHTML =
        '<span class="body">' +
          '<span class="flap"></span>' +
          '<span class="seal">' + letter.seal + '</span>' +
        '</span>' +
        '<small>' + letter.mood + '</small>';

      button.onclick = function () {
        button.classList.add('read');

        readLetters[letter.id] = 1;
        store.set('read', readLetters);

        var title = $('#lt', letterDialog);
        var body = $('#lb', letterDialog);

        if (title) {
          title.textContent = letter.title;
        }

        if (body) {
          body.innerHTML = '';

          letter.body.forEach(function (paragraph, i) {
            var p = document.createElement('p');

            p.textContent = paragraph;
            p.style.cssText =
              'opacity:0;' +
              'transition:opacity 1.2s ' +
              (0.5 + i * 0.7) + 's';

            body.appendChild(p);

            requestAnimationFrame(function () {
              requestAnimationFrame(function () {
                p.style.opacity = 1;
              });
            });
          });
        }

        letterDialog.dataset.from = letter.id;

        burst(button);

        if (typeof letterDialog.showModal === 'function') {
          letterDialog.showModal();
        } else {
          letterDialog.setAttribute('open', '');
        }

        setTimeout(function () {
          burst($('#lt', letterDialog), 10);
        }, 500);
      };

      garden.appendChild(button);
    });

    var closeButton = $('#close', letterDialog);

    if (closeButton) {
      closeButton.onclick = function () {
        if (typeof letterDialog.close === 'function') {
          letterDialog.close();
        } else {
          letterDialog.removeAttribute('open');
        }
      };
    }

    letterDialog.addEventListener('click', function (event) {
      if (event.target === letterDialog) {
        if (typeof letterDialog.close === 'function') {
          letterDialog.close();
        } else {
          letterDialog.removeAttribute('open');
        }
      }
    });
  }

  /* SEVEN-DAY JOURNEY */

  var journey = $('#days');

  if (
    journey &&
    Array.isArray(U.dayNames) &&
    Array.isArray(U.tasks)
  ) {
    var taskState = store.get('tasks', {});

    var dayTitles = [
      "Let's make our first reel! 🌷",
      "We did great yesterday. Let's do Day 2!",
      "Look at us go! Ready for Day 3?",
      "We're halfway there. Let's keep going!",
      "One step closer. Let's do Day 5!",
      "Look how far we've come. Almost there!",
      "It's time to share our little creation!"
    ];

    var bloomPetals = $$('#bloom ellipse');

    function updateProgress() {
      var total = 0;
      var completed = 0;

      U.dayNames.forEach(function (day, dayIndex) {
        var count = 0;

        U.tasks.forEach(function (task, taskIndex) {
          if (taskState[dayIndex + '_' + taskIndex]) {
            count++;
          }
        });

        total += U.tasks.length;
        completed += count;

        var dayCount = $('#dc' + dayIndex);

        if (dayCount) {
          dayCount.textContent =
            count + '/' + U.tasks.length +
            (count === U.tasks.length ? ' ✿' : '');
        }

        if (bloomPetals[dayIndex] && U.tasks.length) {
          bloomPetals[dayIndex].style.opacity =
            0.15 + 0.85 * count / U.tasks.length;

          bloomPetals[dayIndex].style.transform =
            'rotate(' + (dayIndex * 51.4) + 'deg) ' +
            'scale(' + (0.6 + 0.4 * count / U.tasks.length) + ')';
        }
      });

      var percentage = total
        ? Math.round(completed / total * 100)
        : 0;

      var fill = $('#fill');
      var label = $('#pct');
      var finalMessage = $('#final');

      if (fill) {
        fill.style.width = percentage + '%';
      }

      if (label) {
        label.textContent =
          percentage +
          '% completed. No rush, we’re doing this together.';
      }

      if (finalMessage) {
        finalMessage.hidden = completed < total;
      }
    }

    U.dayNames.forEach(function (day, dayIndex) {
      var details = document.createElement('details');

      details.className = 'day reveal in';

      var title = dayTitles[dayIndex] || day;

      var html =
        '<summary>' +
          '<span>Day ' + (dayIndex + 1) +
          ': ' + title + '</span>' +
          '<span id="dc' + dayIndex + '"></span>' +
        '</summary>';

      U.tasks.forEach(function (task, taskIndex) {
        var key = dayIndex + '_' + taskIndex;
        var checked = taskState[key] ? ' checked' : '';

        html +=
          '<label class="task">' +
            '<input type="checkbox" data-k="' +
              key + '"' + checked + '>' +
            '<span class="box" aria-hidden="true">✓</span>' +
            '<span>' + task +
              '<em>' +
                (U.slots && U.slots.length
                  ? U.slots[taskIndex % U.slots.length]
                  : '') +
              '</em>' +
            '</span>' +
          '</label>';
      });

      details.innerHTML = html;
      journey.appendChild(details);

      $$('input[type="checkbox"]', details).forEach(function (checkbox) {
        checkbox.onchange = function () {
          taskState[checkbox.dataset.k] = checkbox.checked;

          store.set('tasks', taskState);
          updateProgress();

          if (checkbox.checked) {
            burst(checkbox.nextElementSibling, 5);

            var allDone = U.tasks.every(function (task, taskIndex) {
              return taskState[dayIndex + '_' + taskIndex];
            });

            if (allDone) {
              burst($('summary', details), 22);
            }
          }
        };
      });
    });

    updateProgress();
  }

})();
