/* global window, document, fetch */
(function () {
  'use strict';

  // This file runs standalone in the browser — it cannot import
  // src/constants/. The values below are the page's half of contracts the
  // server states in src/constants/http.ts; the wiring test is what keeps the
  // two halves from drifting apart.
  var ROUTE = { PLAN: '/plan', SAVE: '/save', CLOSE: '/close' };
  var TOKEN_PARAM = 'token';
  var CONTENT_TYPE_JSON = 'application/json';
  var UNSUPPORTED_TARGET = 'unsupported host rule channel';
  var SAVE_LABEL = 'Save';
  var MOVE_LABEL = 'Save & move';
  var MARKS = { add: '+', remove: '−' };

  var state = window.__BLAS_STATE__;
  if (!state || typeof state !== 'object') return;

  var TOKEN =
    new URLSearchParams(window.location.search).get(TOKEN_PARAM) || '';

  // The server decides which layer the page opens on, from where the rule
  // file is deployed. The page never re-judges it.
  var scope = state.initialScope;

  var options = state.options;
  var level = '';
  var tastes = [];
  var previewRevision = null;

  var elements = {
    root: document.getElementById('project-root'),
    warnings: document.getElementById('warnings'),
    levels: document.getElementById('levels'),
    tastes: document.getElementById('tastes'),
    scopeCrumb: document.getElementById('config_scope'),
    scopeHint: document.getElementById('scope_hint'),
    previewMove: document.getElementById('preview-move'),
    previewFile: document.getElementById('preview-file'),
    previewDiff: document.getElementById('preview-diff'),
    status: document.getElementById('status'),
    save: document.getElementById('save'),
    saveClose: document.getElementById('save-close'),
    close: document.getElementById('close'),
  };

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setStatus(kind, message) {
    elements.status.hidden = false;
    elements.status.setAttribute('data-kind', kind);
    elements.status.textContent = message || '';
  }

  /**
   * Name the stored values the server could not use. The form opens on the
   * defaults in their place, so saving without this notice would replace a
   * file the user could still have repaired.
   */
  function renderWarnings() {
    if (state.warnings.length === 0) return;
    elements.warnings.appendChild(
      element(
        'p',
        '',
        'Some stored choices could not be used when this page opened. Saving a scope replaces its stored choices with the ones shown here.',
      ),
    );
    state.warnings.forEach(function (warning) {
      elements.warnings.appendChild(element('p', '', warning));
    });
    elements.warnings.hidden = false;
  }

  function levelRank(value) {
    return options.levels.findIndex(function (entry) {
      return entry.value === value;
    });
  }

  function levelTitle(value) {
    return options.levels[levelRank(value)].title;
  }

  /**
   * Whether the chosen level rules a taste out.
   *
   * @param {{minLevel: string | null}} taste A taste the server offers.
   * @returns {boolean} True when the taste needs a higher level than the chosen one.
   */
  function isDisabled(taste) {
    return (
      taste.minLevel !== null && levelRank(taste.minLevel) > levelRank(level)
    );
  }

  /**
   * Keep the selected tastes in manifest order.
   *
   * @param {string[]} keys Selected taste keys in any order.
   * @returns {string[]} The same keys ordered as the server lists the tastes.
   */
  function inManifestOrder(keys) {
    return options.tastes
      .map(function (taste) {
        return taste.key;
      })
      .filter(function (key) {
        return keys.indexOf(key) !== -1;
      });
  }

  /** Drop every selected taste that the chosen level disables. */
  function pruneTastes() {
    var allowed = options.tastes
      .filter(function (taste) {
        return !isDisabled(taste);
      })
      .map(function (taste) {
        return taste.key;
      });
    tastes = inManifestOrder(
      tastes.filter(function (key) {
        return allowed.indexOf(key) !== -1;
      }),
    );
  }

  /**
   * Seat the form on the layer the toggle names. The two layers hold
   * different choices, so they are copied from the layer rather than carried
   * across from the one the user just left.
   */
  function seatLayer() {
    var config = state.layers[scope].config;
    level = config.level;
    tastes = config.tastes.slice();
    pruneTastes();
  }

  function body() {
    return {
      scope: scope,
      config: { level: level, tastes: tastes },
      revision: previewRevision,
    };
  }

  function post(path, payload) {
    return fetch(path + '?' + TOKEN_PARAM + '=' + encodeURIComponent(TOKEN), {
      method: 'POST',
      headers: { 'Content-Type': CONTENT_TYPE_JSON },
      body: JSON.stringify(payload),
    }).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok || data.success === false)
          throw new Error(data.message || 'Request failed');
        return data;
      });
    });
  }

  function markLevels() {
    var cards = elements.levels.querySelectorAll('.level-option');
    var i;
    for (i = 0; i < cards.length; i += 1) {
      var radio = cards[i].querySelector('input');
      cards[i].classList.toggle('is-selected', radio.value === level);
    }
  }

  function renderLevels() {
    elements.levels.textContent = '';
    options.levels.forEach(function (option) {
      var card = element('label', 'level-option');

      var radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'level';
      radio.value = option.value;
      radio.checked = option.value === level;
      radio.addEventListener('change', function () {
        level = option.value;
        pruneTastes();
        markLevels();
        renderTastes();
        previewRevision = null;
        refreshPreview();
      });

      var text = element('div', 'level-text');
      text.appendChild(element('div', 'level-name', option.title));
      text.appendChild(element('p', 'level-desc', option.description));

      card.appendChild(radio);
      card.appendChild(text);
      elements.levels.appendChild(card);
    });
    markLevels();
  }

  function renderTastes() {
    elements.tastes.textContent = '';
    options.tastes.forEach(function (taste) {
      var disabled = isDisabled(taste);
      var card = element('div', disabled ? 'taste is-disabled' : 'taste');
      var main = element('div', 'taste-main');

      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = 'taste-' + taste.key;
      checkbox.disabled = disabled;
      checkbox.checked = !disabled && tastes.indexOf(taste.key) !== -1;
      checkbox.addEventListener('change', function () {
        var others = tastes.filter(function (key) {
          return key !== taste.key;
        });
        tastes = inManifestOrder(
          checkbox.checked ? others.concat([taste.key]) : others,
        );
        previewRevision = null;
        refreshPreview();
      });

      var text = element('div', 'taste-text');
      var title = element('label', 'taste-title', taste.title);
      title.htmlFor = checkbox.id;
      text.appendChild(title);
      text.appendChild(element('p', 'taste-desc', taste.description));
      if (disabled)
        text.appendChild(
          element(
            'p',
            'taste-reason',
            'Not available at ' +
              levelTitle(level) +
              ': needs ' +
              levelTitle(taste.minLevel) +
              ' or higher.',
          ),
        );

      main.appendChild(checkbox);
      main.appendChild(text);
      card.appendChild(main);
      elements.tastes.appendChild(card);
    });
  }

  var SCOPE_OPTIONS = [
    ['user', 'User', 'Applies to every repository you open.'],
    [
      'project',
      'Project',
      'Applies to this repository only and is committed with it; the copy in your user rules is removed.',
    ],
  ];

  function renderScope() {
    // Rebuilding the group drops the focused radio, and the inputs are clipped
    // from view — losing focus here would leave arrow-key users with no cursor
    // and nothing on screen to say where it went.
    var hadFocus = elements.scopeCrumb.contains(document.activeElement);
    elements.scopeCrumb.textContent = '';
    SCOPE_OPTIONS.forEach(function (option) {
      var label = element('label', 'scope-option');
      var radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'config_scope';
      radio.value = option[0];
      radio.checked = option[0] === scope;
      radio.addEventListener('change', function () {
        scope = option[0];
        useLayer();
        renderScope();
      });
      label.appendChild(radio);
      label.appendChild(element('span', null, option[1]));
      elements.scopeCrumb.appendChild(label);
    });

    var chosen = SCOPE_OPTIONS.filter(function (option) {
      return option[0] === scope;
    })[0];
    // Two nodes rather than one string: what the layer means keeps the
    // section's left edge while the file it writes sits at the right.
    elements.scopeHint.textContent = '';
    elements.scopeHint.appendChild(
      element('span', 'scope-hint__meaning', chosen[2]),
    );
    elements.scopeHint.appendChild(
      element(
        'span',
        'scope-hint__path',
        state.layers[scope].target || UNSUPPORTED_TARGET,
      ),
    );

    if (!hadFocus) return;
    var focused = elements.scopeCrumb.querySelector('input:checked');
    if (focused) focused.focus();
  }

  /**
   * Point the page at the layer the toggle now names. The level, the tastes
   * and the diff all answer "what does this layer say", so leaving any of
   * them behind shows one layer's answer under the other's name. Only the
   * preview needs the server — composing is not the page's to do.
   */
  function useLayer() {
    seatLayer();
    renderLevels();
    renderTastes();
    previewRevision = null;
    refreshPreview();
  }

  /**
   * Split a text into lines, ignoring trailing whitespace so a missing final
   * newline never shows as a row.
   *
   * @param {string | null} text File text, or null when there is no file.
   * @returns {string[]} The lines, none when the text is absent or blank.
   */
  function splitLines(text) {
    var trimmed = text === null ? '' : text.trimEnd();
    return trimmed === '' ? [] : trimmed.split('\n');
  }

  /**
   * Compare two texts line by line, as a set.
   *
   * @param {string | null} deployed Text at the target now.
   * @param {string} composed Text saving would write.
   * @returns {{action: string, text: string}[]} Removed lines, then added lines.
   */
  function diffLines(deployed, composed) {
    var before = splitLines(deployed);
    var after = splitLines(composed);
    var removed = before.filter(function (line) {
      return after.indexOf(line) === -1;
    });
    var added = after.filter(function (line) {
      return before.indexOf(line) === -1;
    });
    return removed
      .map(function (line) {
        return { action: 'remove', text: line };
      })
      .concat(
        added.map(function (line) {
          return { action: 'add', text: line };
        }),
      );
  }

  function renderMove(report) {
    elements.previewMove.textContent = '';
    if (!report) return;
    var block = element('div', 'scope-move');
    block.appendChild(
      element(
        'p',
        'scope-move-head',
        report.removed
          ? 'Removed from the ' + report.scope + ' scope.'
          : 'The ' +
              report.scope +
              ' scope still holds a copy of this file. Saving removes it there.',
      ),
    );
    block.appendChild(element('p', 'scope-move-path', report.target));
    elements.previewMove.appendChild(block);
  }

  function renderDiff(policy) {
    elements.previewDiff.textContent = '';
    if (policy.target === null) {
      elements.previewDiff.appendChild(
        element('p', 'empty', 'This host has no rule channel to write to.'),
      );
      return;
    }
    var rows = diffLines(policy.deployed, policy.composed);
    if (rows.length === 0) {
      elements.previewDiff.appendChild(
        element('p', 'empty', 'Nothing would change.'),
      );
      return;
    }
    var list = element('div', 'diff');
    rows.forEach(function (change) {
      var row = element('div', 'diff-row');
      row.setAttribute('data-action', change.action);
      row.appendChild(element('span', 'diff-mark', MARKS[change.action]));
      row.appendChild(element('span', 'diff-text', change.text));
      list.appendChild(row);
    });
    elements.previewDiff.appendChild(list);
  }

  /**
   * Show what the server says saving would do. The save button says "move"
   * only when the other scope holds a copy, because a move is not the same
   * act as a write and the label is the last thing read before the click.
   *
   * @param {{policy: object}} data A /plan response.
   */
  function renderPreview(data) {
    var policy = data.policy;
    previewRevision =
      typeof data.policy.revision === 'string' ? data.policy.revision : null;
    elements.previewFile.textContent = policy.composed;
    renderMove(policy.otherScope);
    renderDiff(policy);
    elements.save.textContent = policy.otherScope ? MOVE_LABEL : SAVE_LABEL;
  }

  var previewToken = 0;
  function refreshPreview() {
    var current = ++previewToken;
    return post(ROUTE.PLAN, body())
      .then(function (data) {
        if (current !== previewToken) return;
        renderPreview(data);
      })
      .catch(function (err) {
        if (current !== previewToken) return;
        previewRevision = null;
        elements.previewMove.textContent = '';
        elements.previewFile.textContent = '';
        elements.previewDiff.textContent = '';
        elements.save.textContent = SAVE_LABEL;
        elements.previewDiff.appendChild(
          element('p', 'empty', 'Preview unavailable: ' + err.message),
        );
      });
  }

  /**
   * Lock or unlock every control. The choices are locked with the buttons so
   * a save never reports "Saved" next to choices it did not carry; a taste
   * the chosen level rules out stays disabled when the lock lifts.
   *
   * @param {boolean} busy True while a request is in flight.
   */
  function setBusy(busy) {
    [elements.save, elements.saveClose, elements.close].forEach(function (btn) {
      btn.disabled = busy;
    });
    [elements.levels, elements.scopeCrumb].forEach(function (group) {
      group.querySelectorAll('input').forEach(function (input) {
        input.disabled = busy;
      });
    });
    options.tastes.forEach(function (taste) {
      var checkbox = document.getElementById('taste-' + taste.key);
      if (checkbox) checkbox.disabled = busy || isDisabled(taste);
    });
  }

  function describeFailure(failure) {
    return (
      'applied: ' +
      failure.applied.join(', ') +
      '; failed: ' +
      failure.failed.target +
      ' (' +
      failure.failed.error +
      '); not attempted: ' +
      failure.notAttempted.join(', ') +
      '; backups: ' +
      failure.backupPaths.join(', ')
    );
  }

  /**
   * Say why a save left the chosen scope unchanged. Only a `conflict` means
   * the preview went stale; any other action is a write that failed, and
   * saving again would fail the same way until its reason is dealt with.
   *
   * @param {{outcomes: {action: string, target: string, reason?: string}[]}} policy Result of a save that did not land.
   * @returns {string} The status text.
   */
  function describeRefusal(policy) {
    var failed = policy.outcomes.filter(function (outcome) {
      return outcome.action !== 'conflict';
    });
    if (failed.length === 0)
      return 'The preview changed. Review it and save again.';
    return (
      'Nothing was saved. ' +
      failed
        .map(function (outcome) {
          return (
            (outcome.target || UNSUPPORTED_TARGET) +
            ': ' +
            (outcome.reason || outcome.action)
          );
        })
        .join('; ')
    );
  }

  function save(thenClose) {
    previewToken += 1;
    setBusy(true);
    setStatus('info', 'Saving…');
    post(ROUTE.SAVE, body())
      .then(function (data) {
        var policy = data.policy;
        var failures = (policy.partialFailures || []).concat(
          (policy.otherScope && policy.otherScope.partialFailures) || [],
        );
        if (failures.length) {
          previewRevision = null;
          setStatus(
            'error',
            'Partial rule application — ' +
              failures.map(describeFailure).join('; '),
          );
          setBusy(false);
          return undefined;
        }
        if (policy.landed && !policy.applied) {
          previewRevision = null;
          state.layers[scope].config = { level: level, tastes: tastes.slice() };
          setStatus(
            'error',
            'Saved to ' +
              policy.target +
              ', but the copy at ' +
              policy.otherScope.target +
              ' could not be removed. Remove it, then save again.',
          );
          return refreshPreview().then(function () {
            setBusy(false);
          });
        }
        if (!policy.landed) {
          previewRevision = null;
          setStatus('error', describeRefusal(policy));
          return refreshPreview().then(function () {
            setBusy(false);
          });
        }
        state.layers[scope].config = { level: level, tastes: tastes.slice() };
        setStatus('ok', 'Saved. You can return to the session.');
        if (thenClose) return post(ROUTE.CLOSE, {}).then(closeWindow);
        return refreshPreview().then(function () {
          setBusy(false);
        });
      })
      .catch(function (err) {
        previewRevision = null;
        setStatus('error', err.message);
        return refreshPreview().then(function () {
          setBusy(false);
        });
      });
  }

  function closeWindow() {
    setStatus('ok', 'Saved. This tab can be closed.');
    window.close();
  }

  elements.save.addEventListener('click', function () {
    save(false);
  });
  elements.saveClose.addEventListener('click', function () {
    save(true);
  });
  elements.close.addEventListener('click', function () {
    setBusy(true);
    setStatus('info', 'Closing…');
    post(ROUTE.CLOSE, {})
      .then(function () {
        window.close();
      })
      .catch(function (err) {
        setStatus('error', err.message);
        setBusy(false);
      });
  });

  elements.root.textContent = state.projectRoot;
  renderWarnings();
  seatLayer();
  renderLevels();
  renderTastes();
  renderScope();
  refreshPreview();
})();
