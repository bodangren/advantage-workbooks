/* global window */
/**
 * Static SCORM 1.2 API wrapper for the digital export track.
 *
 * The SCORM exporter copies this file verbatim into the zip at
 * `shared/scorm-api.js`, and each lesson page loads it with a relative
 * `<script src="../../shared/scorm-api.js">` tag. The page shell owns `init`
 * on load and `finish` on unload; the lesson template owns the Submit
 * writes (`cmi.core.lesson_status`, `cmi.core.score.raw`) plus `commit`.
 *
 * Every method is a no-op (never throws) when `window.API` is absent, so a
 * lesson page opened outside an LMS still renders and scores locally. `init`
 * writes `cmi.core.score.min` `0` and `cmi.core.score.max` `100` once; the
 * raw percent (0 to 100) is written by the template on Submit.
 */
(function () {
  'use strict';

  var started = false;
  var finished = false;

  /**
   * Find the SCORM 1.2 LMS API by walking up the frame chain from window.
   * @returns The LMS API object, or null when no LMS is present.
   */
  function findApi() {
    if (typeof window === 'undefined') {
      return null;
    }
    var node = window;
    var hops = 0;
    while (node && hops < 500) {
      var api = null;
      try {
        api = node.API ? node.API : null;
      } catch {
        return null;
      }
      if (api) {
        return api;
      }
      if (node === node.parent || !node.parent) {
        break;
      }
      node = node.parent;
      hops += 1;
    }
    return null;
  }

  var SCORM = {
    /**
     * Start the lesson: call LMSInitialize once, then record the score range.
     * @returns True when an LMS accepted the initialization.
     */
    init: function () {
      var api = findApi();
      if (!api || started) {
        return false;
      }
      var ok = false;
      try {
        ok = api.LMSInitialize('') === 'true';
      } catch {
        return false;
      }
      if (ok) {
        started = true;
        SCORM.setvalue('cmi.core.score.min', '0');
        SCORM.setvalue('cmi.core.score.max', '100');
      }
      return ok;
    },

    /**
     * Write one SCORM data-model value through LMSSetValue.
     * @param key The SCORM data-model key.
     * @param value The value to record.
     * @returns True when an LMS accepted the value.
     */
    setvalue: function (key, value) {
      var api = findApi();
      if (!api) {
        return false;
      }
      try {
        return api.LMSSetValue(key, String(value)) === 'true';
      } catch {
        return false;
      }
    },

    /**
     * Read one SCORM data-model value through LMSGetValue.
     * @param key The SCORM data-model key.
     * @returns The LMS value, or an empty string without an LMS.
     */
    getvalue: function (key) {
      var api = findApi();
      if (!api) {
        return '';
      }
      try {
        return api.LMSGetValue(key);
      } catch {
        return '';
      }
    },

    /**
     * Persist recorded values through LMSCommit.
     * @returns True when an LMS accepted the commit.
     */
    commit: function () {
      var api = findApi();
      if (!api) {
        return false;
      }
      try {
        return api.LMSCommit('') === 'true';
      } catch {
        return false;
      }
    },

    /**
     * End the lesson: call LMSFinish once.
     * @returns True when an LMS accepted the finish.
     */
    finish: function () {
      var api = findApi();
      if (!api || finished) {
        return false;
      }
      try {
        if (api.LMSFinish('') === 'true') {
          finished = true;
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },
  };

  if (typeof window !== 'undefined') {
    window.SCORM = SCORM;
  }
})();
