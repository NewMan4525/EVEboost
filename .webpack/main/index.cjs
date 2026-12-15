/******/ (() => {
  // webpackBootstrap
  /******/ var __webpack_modules__ = {
    /***/ './node_modules/electron-squirrel-startup/index.js' (
    /*!*********************************************************!*\
  !*** ./node_modules/electron-squirrel-startup/index.js ***!
  \*********************************************************/
      module,
      __unused_webpack_exports,
      __webpack_require__,
    ) {
      var path = __webpack_require__(/*! path */ 'path');
      var spawn = __webpack_require__(
        /*! child_process */ 'child_process',
      ).spawn;
      var debug = __webpack_require__(
        /*! debug */ './node_modules/electron-squirrel-startup/node_modules/debug/src/index.js',
      )('electron-squirrel-startup');
      var app = __webpack_require__(/*! electron */ 'electron').app;

      var run = function (args, done) {
        var updateExe = path.resolve(
          path.dirname(process.execPath),
          '..',
          'Update.exe',
        );
        debug('Spawning `%s` with args `%s`', updateExe, args);
        spawn(updateExe, args, {
          detached: true,
        }).on('close', done);
      };

      var check = function () {
        if (process.platform === 'win32') {
          var cmd = process.argv[1];
          debug('processing squirrel command `%s`', cmd);
          var target = path.basename(process.execPath);

          if (cmd === '--squirrel-install' || cmd === '--squirrel-updated') {
            run(['--createShortcut=' + target + ''], app.quit);
            return true;
          }
          if (cmd === '--squirrel-uninstall') {
            run(['--removeShortcut=' + target + ''], app.quit);
            return true;
          }
          if (cmd === '--squirrel-obsolete') {
            app.quit();
            return true;
          }
        }
        return false;
      };

      module.exports = check();

      /***/
    },

    /***/ './node_modules/electron-squirrel-startup/node_modules/debug/src/browser.js' (
    /*!**********************************************************************************!*\
  !*** ./node_modules/electron-squirrel-startup/node_modules/debug/src/browser.js ***!
  \**********************************************************************************/
      module,
      exports,
      __webpack_require__,
    ) {
      /**
       * This is the web browser implementation of `debug()`.
       *
       * Expose `debug()` as the module.
       */

      exports = module.exports = __webpack_require__(
        /*! ./debug */ './node_modules/electron-squirrel-startup/node_modules/debug/src/debug.js',
      );
      exports.log = log;
      exports.formatArgs = formatArgs;
      exports.save = save;
      exports.load = load;
      exports.useColors = useColors;
      exports.storage =
        'undefined' != typeof chrome && 'undefined' != typeof chrome.storage
          ? chrome.storage.local
          : localstorage();

      /**
       * Colors.
       */

      exports.colors = [
        'lightseagreen',
        'forestgreen',
        'goldenrod',
        'dodgerblue',
        'darkorchid',
        'crimson',
      ];

      /**
       * Currently only WebKit-based Web Inspectors, Firefox >= v31,
       * and the Firebug extension (any Firefox version) are known
       * to support "%c" CSS customizations.
       *
       * TODO: add a `localStorage` variable to explicitly enable/disable colors
       */

      function useColors() {
        // NB: In an Electron preload script, document will be defined but not fully
        // initialized. Since we know we're in Chrome, we'll just detect this case
        // explicitly
        if (
          typeof window !== 'undefined' &&
          window.process &&
          window.process.type === 'renderer'
        ) {
          return true;
        }

        // is webkit? http://stackoverflow.com/a/16459606/376773
        // document is undefined in react-native: https://github.com/facebook/react-native/pull/1632
        return (
          (typeof document !== 'undefined' &&
            document.documentElement &&
            document.documentElement.style &&
            document.documentElement.style.WebkitAppearance) ||
          // is firebug? http://stackoverflow.com/a/398120/376773
          (typeof window !== 'undefined' &&
            window.console &&
            (window.console.firebug ||
              (window.console.exception && window.console.table))) ||
          // is firefox >= v31?
          // https://developer.mozilla.org/en-US/docs/Tools/Web_Console#Styling_messages
          (typeof navigator !== 'undefined' &&
            navigator.userAgent &&
            navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/) &&
            parseInt(RegExp.$1, 10) >= 31) ||
          // double check webkit in userAgent just in case we are in a worker
          (typeof navigator !== 'undefined' &&
            navigator.userAgent &&
            navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/))
        );
      }

      /**
       * Map %j to `JSON.stringify()`, since no Web Inspectors do that by default.
       */

      exports.formatters.j = function (v) {
        try {
          return JSON.stringify(v);
        } catch (err) {
          return '[UnexpectedJSONParseError]: ' + err.message;
        }
      };

      /**
       * Colorize log arguments if enabled.
       *
       * @api public
       */

      function formatArgs(args) {
        var useColors = this.useColors;

        args[0] =
          (useColors ? '%c' : '') +
          this.namespace +
          (useColors ? ' %c' : ' ') +
          args[0] +
          (useColors ? '%c ' : ' ') +
          '+' +
          exports.humanize(this.diff);

        if (!useColors) return;

        var c = 'color: ' + this.color;
        args.splice(1, 0, c, 'color: inherit');

        // the final "%c" is somewhat tricky, because there could be other
        // arguments passed either before or after the %c, so we need to
        // figure out the correct index to insert the CSS into
        var index = 0;
        var lastC = 0;
        args[0].replace(/%[a-zA-Z%]/g, function (match) {
          if ('%%' === match) return;
          index++;
          if ('%c' === match) {
            // we only are interested in the *last* %c
            // (the user may have provided their own)
            lastC = index;
          }
        });

        args.splice(lastC, 0, c);
      }

      /**
       * Invokes `console.log()` when available.
       * No-op when `console.log` is not a "function".
       *
       * @api public
       */

      function log() {
        // this hackery is required for IE8/9, where
        // the `console.log` function doesn't have 'apply'
        return (
          'object' === typeof console &&
          console.log &&
          Function.prototype.apply.call(console.log, console, arguments)
        );
      }

      /**
       * Save `namespaces`.
       *
       * @param {String} namespaces
       * @api private
       */

      function save(namespaces) {
        try {
          if (null == namespaces) {
            exports.storage.removeItem('debug');
          } else {
            exports.storage.debug = namespaces;
          }
        } catch (e) {}
      }

      /**
       * Load `namespaces`.
       *
       * @return {String} returns the previously persisted debug modes
       * @api private
       */

      function load() {
        var r;
        try {
          r = exports.storage.debug;
        } catch (e) {}

        // If debug isn't set in LS, and we're in Electron, try to load $DEBUG
        if (!r && typeof process !== 'undefined' && 'env' in process) {
          r = process.env.DEBUG;
        }

        return r;
      }

      /**
       * Enable namespaces listed in `localStorage.debug` initially.
       */

      exports.enable(load());

      /**
       * Localstorage attempts to return the localstorage.
       *
       * This is necessary because safari throws
       * when a user disables cookies/localstorage
       * and you attempt to access it.
       *
       * @return {LocalStorage}
       * @api private
       */

      function localstorage() {
        try {
          return window.localStorage;
        } catch (e) {}
      }

      /***/
    },

    /***/ './node_modules/electron-squirrel-startup/node_modules/debug/src/debug.js' (
    /*!********************************************************************************!*\
  !*** ./node_modules/electron-squirrel-startup/node_modules/debug/src/debug.js ***!
  \********************************************************************************/
      module,
      exports,
      __webpack_require__,
    ) {
      /**
       * This is the common logic for both the Node.js and web browser
       * implementations of `debug()`.
       *
       * Expose `debug()` as the module.
       */

      exports =
        module.exports =
        createDebug.debug =
        createDebug['default'] =
          createDebug;
      exports.coerce = coerce;
      exports.disable = disable;
      exports.enable = enable;
      exports.enabled = enabled;
      exports.humanize = __webpack_require__(
        /*! ms */ './node_modules/electron-squirrel-startup/node_modules/ms/index.js',
      );

      /**
       * The currently active debug mode names, and names to skip.
       */

      exports.names = [];
      exports.skips = [];

      /**
       * Map of special "%n" handling functions, for the debug "format" argument.
       *
       * Valid key names are a single, lower or upper-case letter, i.e. "n" and "N".
       */

      exports.formatters = {};

      /**
       * Previous log timestamp.
       */

      var prevTime;

      /**
       * Select a color.
       * @param {String} namespace
       * @return {Number}
       * @api private
       */

      function selectColor(namespace) {
        var hash = 0,
          i;

        for (i in namespace) {
          hash = (hash << 5) - hash + namespace.charCodeAt(i);
          hash |= 0; // Convert to 32bit integer
        }

        return exports.colors[Math.abs(hash) % exports.colors.length];
      }

      /**
       * Create a debugger with the given `namespace`.
       *
       * @param {String} namespace
       * @return {Function}
       * @api public
       */

      function createDebug(namespace) {
        function debug() {
          // disabled?
          if (!debug.enabled) return;

          var self = debug;

          // set `diff` timestamp
          var curr = +new Date();
          var ms = curr - (prevTime || curr);
          self.diff = ms;
          self.prev = prevTime;
          self.curr = curr;
          prevTime = curr;

          // turn the `arguments` into a proper Array
          var args = new Array(arguments.length);
          for (var i = 0; i < args.length; i++) {
            args[i] = arguments[i];
          }

          args[0] = exports.coerce(args[0]);

          if ('string' !== typeof args[0]) {
            // anything else let's inspect with %O
            args.unshift('%O');
          }

          // apply any `formatters` transformations
          var index = 0;
          args[0] = args[0].replace(/%([a-zA-Z%])/g, function (match, format) {
            // if we encounter an escaped % then don't increase the array index
            if (match === '%%') return match;
            index++;
            var formatter = exports.formatters[format];
            if ('function' === typeof formatter) {
              var val = args[index];
              match = formatter.call(self, val);

              // now we need to remove `args[index]` since it's inlined in the `format`
              args.splice(index, 1);
              index--;
            }
            return match;
          });

          // apply env-specific formatting (colors, etc.)
          exports.formatArgs.call(self, args);

          var logFn = debug.log || exports.log || console.log.bind(console);
          logFn.apply(self, args);
        }

        debug.namespace = namespace;
        debug.enabled = exports.enabled(namespace);
        debug.useColors = exports.useColors();
        debug.color = selectColor(namespace);

        // env-specific initialization logic for debug instances
        if ('function' === typeof exports.init) {
          exports.init(debug);
        }

        return debug;
      }

      /**
       * Enables a debug mode by namespaces. This can include modes
       * separated by a colon and wildcards.
       *
       * @param {String} namespaces
       * @api public
       */

      function enable(namespaces) {
        exports.save(namespaces);

        exports.names = [];
        exports.skips = [];

        var split = (typeof namespaces === 'string' ? namespaces : '').split(
          /[\s,]+/,
        );
        var len = split.length;

        for (var i = 0; i < len; i++) {
          if (!split[i]) continue; // ignore empty strings
          namespaces = split[i].replace(/\*/g, '.*?');
          if (namespaces[0] === '-') {
            exports.skips.push(new RegExp('^' + namespaces.substr(1) + '$'));
          } else {
            exports.names.push(new RegExp('^' + namespaces + '$'));
          }
        }
      }

      /**
       * Disable debug output.
       *
       * @api public
       */

      function disable() {
        exports.enable('');
      }

      /**
       * Returns true if the given mode name is enabled, false otherwise.
       *
       * @param {String} name
       * @return {Boolean}
       * @api public
       */

      function enabled(name) {
        var i, len;
        for (i = 0, len = exports.skips.length; i < len; i++) {
          if (exports.skips[i].test(name)) {
            return false;
          }
        }
        for (i = 0, len = exports.names.length; i < len; i++) {
          if (exports.names[i].test(name)) {
            return true;
          }
        }
        return false;
      }

      /**
       * Coerce `val`.
       *
       * @param {Mixed} val
       * @return {Mixed}
       * @api private
       */

      function coerce(val) {
        if (val instanceof Error) return val.stack || val.message;
        return val;
      }

      /***/
    },

    /***/ './node_modules/electron-squirrel-startup/node_modules/debug/src/index.js' (
    /*!********************************************************************************!*\
  !*** ./node_modules/electron-squirrel-startup/node_modules/debug/src/index.js ***!
  \********************************************************************************/
      module,
      __unused_webpack_exports,
      __webpack_require__,
    ) {
      /**
       * Detect Electron renderer process, which is node, but we should
       * treat as a browser.
       */

      if (typeof process !== 'undefined' && process.type === 'renderer') {
        module.exports = __webpack_require__(
          /*! ./browser.js */ './node_modules/electron-squirrel-startup/node_modules/debug/src/browser.js',
        );
      } else {
        module.exports = __webpack_require__(
          /*! ./node.js */ './node_modules/electron-squirrel-startup/node_modules/debug/src/node.js',
        );
      }

      /***/
    },

    /***/ './node_modules/electron-squirrel-startup/node_modules/debug/src/node.js' (
    /*!*******************************************************************************!*\
  !*** ./node_modules/electron-squirrel-startup/node_modules/debug/src/node.js ***!
  \*******************************************************************************/
      module,
      exports,
      __webpack_require__,
    ) {
      /**
       * Module dependencies.
       */

      var tty = __webpack_require__(/*! tty */ 'tty');
      var util = __webpack_require__(/*! util */ 'util');

      /**
       * This is the Node.js implementation of `debug()`.
       *
       * Expose `debug()` as the module.
       */

      exports = module.exports = __webpack_require__(
        /*! ./debug */ './node_modules/electron-squirrel-startup/node_modules/debug/src/debug.js',
      );
      exports.init = init;
      exports.log = log;
      exports.formatArgs = formatArgs;
      exports.save = save;
      exports.load = load;
      exports.useColors = useColors;

      /**
       * Colors.
       */

      exports.colors = [6, 2, 3, 4, 5, 1];

      /**
       * Build up the default `inspectOpts` object from the environment variables.
       *
       *   $ DEBUG_COLORS=no DEBUG_DEPTH=10 DEBUG_SHOW_HIDDEN=enabled node script.js
       */

      exports.inspectOpts = Object.keys(process.env)
        .filter(function (key) {
          return /^debug_/i.test(key);
        })
        .reduce(function (obj, key) {
          // camel-case
          var prop = key
            .substring(6)
            .toLowerCase()
            .replace(/_([a-z])/g, function (_, k) {
              return k.toUpperCase();
            });

          // coerce string value into JS value
          var val = process.env[key];
          if (/^(yes|on|true|enabled)$/i.test(val)) val = true;
          else if (/^(no|off|false|disabled)$/i.test(val)) val = false;
          else if (val === 'null') val = null;
          else val = Number(val);

          obj[prop] = val;
          return obj;
        }, {});

      /**
       * The file descriptor to write the `debug()` calls to.
       * Set the `DEBUG_FD` env variable to override with another value. i.e.:
       *
       *   $ DEBUG_FD=3 node script.js 3>debug.log
       */

      var fd = parseInt(process.env.DEBUG_FD, 10) || 2;

      if (1 !== fd && 2 !== fd) {
        util.deprecate(
          function () {},
          'except for stderr(2) and stdout(1), any other usage of DEBUG_FD is deprecated. Override debug.log if you want to use a different log function (https://git.io/debug_fd)',
        )();
      }

      var stream =
        1 === fd
          ? process.stdout
          : 2 === fd
            ? process.stderr
            : createWritableStdioStream(fd);

      /**
       * Is stdout a TTY? Colored output is enabled when `true`.
       */

      function useColors() {
        return 'colors' in exports.inspectOpts
          ? Boolean(exports.inspectOpts.colors)
          : tty.isatty(fd);
      }

      /**
       * Map %o to `util.inspect()`, all on a single line.
       */

      exports.formatters.o = function (v) {
        this.inspectOpts.colors = this.useColors;
        return util
          .inspect(v, this.inspectOpts)
          .split('\n')
          .map(function (str) {
            return str.trim();
          })
          .join(' ');
      };

      /**
       * Map %o to `util.inspect()`, allowing multiple lines if needed.
       */

      exports.formatters.O = function (v) {
        this.inspectOpts.colors = this.useColors;
        return util.inspect(v, this.inspectOpts);
      };

      /**
       * Adds ANSI color escape codes if enabled.
       *
       * @api public
       */

      function formatArgs(args) {
        var name = this.namespace;
        var useColors = this.useColors;

        if (useColors) {
          var c = this.color;
          var prefix = '  \u001b[3' + c + ';1m' + name + ' ' + '\u001b[0m';

          args[0] = prefix + args[0].split('\n').join('\n' + prefix);
          args.push(
            '\u001b[3' + c + 'm+' + exports.humanize(this.diff) + '\u001b[0m',
          );
        } else {
          args[0] = new Date().toUTCString() + ' ' + name + ' ' + args[0];
        }
      }

      /**
       * Invokes `util.format()` with the specified arguments and writes to `stream`.
       */

      function log() {
        return stream.write(util.format.apply(util, arguments) + '\n');
      }

      /**
       * Save `namespaces`.
       *
       * @param {String} namespaces
       * @api private
       */

      function save(namespaces) {
        if (null == namespaces) {
          // If you set a process.env field to null or undefined, it gets cast to the
          // string 'null' or 'undefined'. Just delete instead.
          delete process.env.DEBUG;
        } else {
          process.env.DEBUG = namespaces;
        }
      }

      /**
       * Load `namespaces`.
       *
       * @return {String} returns the previously persisted debug modes
       * @api private
       */

      function load() {
        return process.env.DEBUG;
      }

      /**
       * Copied from `node/src/node.js`.
       *
       * XXX: It's lame that node doesn't expose this API out-of-the-box. It also
       * relies on the undocumented `tty_wrap.guessHandleType()` which is also lame.
       */

      function createWritableStdioStream(fd) {
        var stream;
        var tty_wrap = process.binding('tty_wrap');

        // Note stream._type is used for test-module-load-list.js

        switch (tty_wrap.guessHandleType(fd)) {
          case 'TTY':
            stream = new tty.WriteStream(fd);
            stream._type = 'tty';

            // Hack to have stream not keep the event loop alive.
            // See https://github.com/joyent/node/issues/1726
            if (stream._handle && stream._handle.unref) {
              stream._handle.unref();
            }
            break;

          case 'FILE':
            var fs = __webpack_require__(/*! fs */ 'fs');
            stream = new fs.SyncWriteStream(fd, { autoClose: false });
            stream._type = 'fs';
            break;

          case 'PIPE':
          case 'TCP':
            var net = __webpack_require__(/*! net */ 'net');
            stream = new net.Socket({
              fd: fd,
              readable: false,
              writable: true,
            });

            // FIXME Should probably have an option in net.Socket to create a
            // stream from an existing fd which is writable only. But for now
            // we'll just add this hack and set the `readable` member to false.
            // Test: ./node test/fixtures/echo.js < /etc/passwd
            stream.readable = false;
            stream.read = null;
            stream._type = 'pipe';

            // FIXME Hack to have stream not keep the event loop alive.
            // See https://github.com/joyent/node/issues/1726
            if (stream._handle && stream._handle.unref) {
              stream._handle.unref();
            }
            break;

          default:
            // Probably an error on in uv_guess_handle()
            throw new Error('Implement me. Unknown stream file type!');
        }

        // For supporting legacy API we put the FD here.
        stream.fd = fd;

        stream._isStdio = true;

        return stream;
      }

      /**
       * Init logic for `debug` instances.
       *
       * Create a new `inspectOpts` object in case `useColors` is set
       * differently for a particular `debug` instance.
       */

      function init(debug) {
        debug.inspectOpts = {};

        var keys = Object.keys(exports.inspectOpts);
        for (var i = 0; i < keys.length; i++) {
          debug.inspectOpts[keys[i]] = exports.inspectOpts[keys[i]];
        }
      }

      /**
       * Enable namespaces listed in `process.env.DEBUG` initially.
       */

      exports.enable(load());

      /***/
    },

    /***/ './node_modules/electron-squirrel-startup/node_modules/ms/index.js' (
    /*!*************************************************************************!*\
  !*** ./node_modules/electron-squirrel-startup/node_modules/ms/index.js ***!
  \*************************************************************************/
      module,
    ) {
      /**
       * Helpers.
       */

      var s = 1000;
      var m = s * 60;
      var h = m * 60;
      var d = h * 24;
      var y = d * 365.25;

      /**
       * Parse or format the given `val`.
       *
       * Options:
       *
       *  - `long` verbose formatting [false]
       *
       * @param {String|Number} val
       * @param {Object} [options]
       * @throws {Error} throw an error if val is not a non-empty string or a number
       * @return {String|Number}
       * @api public
       */

      module.exports = function (val, options) {
        options = options || {};
        var type = typeof val;
        if (type === 'string' && val.length > 0) {
          return parse(val);
        } else if (type === 'number' && isNaN(val) === false) {
          return options.long ? fmtLong(val) : fmtShort(val);
        }
        throw new Error(
          'val is not a non-empty string or a valid number. val=' +
            JSON.stringify(val),
        );
      };

      /**
       * Parse the given `str` and return milliseconds.
       *
       * @param {String} str
       * @return {Number}
       * @api private
       */

      function parse(str) {
        str = String(str);
        if (str.length > 100) {
          return;
        }
        var match =
          /^((?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|years?|yrs?|y)?$/i.exec(
            str,
          );
        if (!match) {
          return;
        }
        var n = parseFloat(match[1]);
        var type = (match[2] || 'ms').toLowerCase();
        switch (type) {
          case 'years':
          case 'year':
          case 'yrs':
          case 'yr':
          case 'y':
            return n * y;
          case 'days':
          case 'day':
          case 'd':
            return n * d;
          case 'hours':
          case 'hour':
          case 'hrs':
          case 'hr':
          case 'h':
            return n * h;
          case 'minutes':
          case 'minute':
          case 'mins':
          case 'min':
          case 'm':
            return n * m;
          case 'seconds':
          case 'second':
          case 'secs':
          case 'sec':
          case 's':
            return n * s;
          case 'milliseconds':
          case 'millisecond':
          case 'msecs':
          case 'msec':
          case 'ms':
            return n;
          default:
            return undefined;
        }
      }

      /**
       * Short format for `ms`.
       *
       * @param {Number} ms
       * @return {String}
       * @api private
       */

      function fmtShort(ms) {
        if (ms >= d) {
          return Math.round(ms / d) + 'd';
        }
        if (ms >= h) {
          return Math.round(ms / h) + 'h';
        }
        if (ms >= m) {
          return Math.round(ms / m) + 'm';
        }
        if (ms >= s) {
          return Math.round(ms / s) + 's';
        }
        return ms + 'ms';
      }

      /**
       * Long format for `ms`.
       *
       * @param {Number} ms
       * @return {String}
       * @api private
       */

      function fmtLong(ms) {
        return (
          plural(ms, d, 'day') ||
          plural(ms, h, 'hour') ||
          plural(ms, m, 'minute') ||
          plural(ms, s, 'second') ||
          ms + ' ms'
        );
      }

      /**
       * Pluralization helper.
       */

      function plural(ms, n, name) {
        if (ms < n) {
          return;
        }
        if (ms < n * 1.5) {
          return Math.floor(ms / n) + ' ' + name;
        }
        return Math.ceil(ms / n) + ' ' + name + 's';
      }

      /***/
    },

    /***/ './src/assets/icon.ico' (
    /*!*****************************!*\
  !*** ./src/assets/icon.ico ***!
  \*****************************/
      module,
      __unused_webpack_exports,
      __webpack_require__,
    ) {
      'use strict';
      module.exports = __webpack_require__.p + 'e23f7e6caf1d24404ece.ico';

      /***/
    },

    /***/ child_process (
    /*!********************************!*\
  !*** external "child_process" ***!
  \********************************/
      module,
    ) {
      'use strict';
      module.exports = require('child_process');

      /***/
    },

    /***/ electron (
    /*!***************************!*\
  !*** external "electron" ***!
  \***************************/
      module,
    ) {
      'use strict';
      module.exports = require('electron');

      /***/
    },

    /***/ fs (
    /*!*********************!*\
  !*** external "fs" ***!
  \*********************/
      module,
    ) {
      'use strict';
      module.exports = require('fs');

      /***/
    },

    /***/ net (
    /*!**********************!*\
  !*** external "net" ***!
  \**********************/
      module,
    ) {
      'use strict';
      module.exports = require('net');

      /***/
    },

    /***/ 'node:child_process' (
    /*!*************************************!*\
  !*** external "node:child_process" ***!
  \*************************************/
      module,
    ) {
      'use strict';
      module.exports = require('node:child_process');

      /***/
    },

    /***/ 'node:fs/promises' (
    /*!***********************************!*\
  !*** external "node:fs/promises" ***!
  \***********************************/
      module,
    ) {
      'use strict';
      module.exports = require('node:fs/promises');

      /***/
    },

    /***/ 'node:path' (
    /*!****************************!*\
  !*** external "node:path" ***!
  \****************************/
      module,
    ) {
      'use strict';
      module.exports = require('node:path');

      /***/
    },

    /***/ path (
    /*!***********************!*\
  !*** external "path" ***!
  \***********************/
      module,
    ) {
      'use strict';
      module.exports = require('path');

      /***/
    },

    /***/ tty (
    /*!**********************!*\
  !*** external "tty" ***!
  \**********************/
      module,
    ) {
      'use strict';
      module.exports = require('tty');

      /***/
    },

    /***/ util (
    /*!***********************!*\
  !*** external "util" ***!
  \***********************/
      module,
    ) {
      'use strict';
      module.exports = require('util');

      /***/
    },

    /***/ './src/OS/adminChecker.js' (
    /*!********************************!*\
  !*** ./src/OS/adminChecker.js ***!
  \********************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ hasAdminRights: () => /* binding */ hasAdminRights,
        /* harmony export */ relaunchElevated: () =>
          /* binding */ relaunchElevated,
        /* harmony export */
      });
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:path */ 'node:path');
      /* harmony import */ var node_child_process__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(/*! node:child_process */ 'node:child_process');
      /* harmony import */ var _common_constants_adminConstants_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/common/constants/adminConstants.js */ './src/common/constants/adminConstants.js',
        );
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/OS/adminChecker.js

      /**
       * Экранирует строку для безопасной передачи в одинарных кавычках PowerShell.
       *
       * @param {string} value - Исходная строка.
       * @returns {string} Экранированная строка в одинарных кавычках.
       */
      function quotePsArg(value) {
        return `'${String(value).replace(/'/g, "''")}'`;
      }

      /**
       * Возвращает полный путь к системной утилите fltmc.exe.
       *
       * @returns {string} Абсолютный путь к fltmc.exe.
       */
      function getFltmcPath() {
        const sysRoot = process.env.SystemRoot || 'C:\\Windows';
        return node_path__WEBPACK_IMPORTED_MODULE_0__.join(
          sysRoot,
          'System32',
          _common_constants_adminConstants_js__WEBPACK_IMPORTED_MODULE_2__
            .ADMIN_CHECK_CMD.WIN_COMMAND,
        );
      }

      /**
       * Проверяет наличие повышенных прав (администратора / root) у текущего процесса.
       *
       * @returns {Promise<{ ok: boolean, data?: boolean, error?: string }>} Результат проверки.
       */
      function hasAdminRights() {
        return new Promise((resolve) => {
          try {
            if (process.platform !== 'win32') {
              const isRoot =
                typeof process.getuid === 'function' && process.getuid() === 0;
              resolve({ ok: true, data: isRoot });
              return;
            }

            (0, node_child_process__WEBPACK_IMPORTED_MODULE_1__.execFile)(
              getFltmcPath(),
              [
                ..._common_constants_adminConstants_js__WEBPACK_IMPORTED_MODULE_2__
                  .ADMIN_CHECK_CMD.WIN_ARGS,
              ],
              {
                windowsHide: true,
                timeout:
                  _common_constants_adminConstants_js__WEBPACK_IMPORTED_MODULE_2__
                    .ADMIN_CHECK_CMD.TIMEOUT_MS,
              },
              (error) => {
                resolve({ ok: true, data: !error });
              },
            );
          } catch (error) {
            console.error(
              '[adminChecker] Ошибка при проверке прав администратора:',
              error,
            );
            resolve({ ok: false, error: error.message });
          }
        });
      }

      /**
       * Запускает новый экземпляр приложения с правами администратора через UAC (Windows).
       *
       * @param {string} execPath - Путь к исполняемому файлу (process.execPath).
       * @param {string[]} [args=[]] - Аргументы запуска.
       * @returns {Promise<{ ok: boolean, data?: { launched: boolean }, error?: string }>} Результат запуска.
       */
      function relaunchElevated(execPath, args = []) {
        return new Promise((resolve) => {
          try {
            if (
              process.platform !== 'win32' ||
              !(0,
              _common_helpers_js__WEBPACK_IMPORTED_MODULE_3__.isNonEmptyString)(
                execPath,
              )
            ) {
              resolve({ ok: true, data: { launched: false } });
              return;
            }

            const safePath = quotePsArg(execPath);
            const validArgs = Array.isArray(args)
              ? args.filter(
                  _common_helpers_js__WEBPACK_IMPORTED_MODULE_3__.isNonEmptyString,
                )
              : [];
            const argListPart =
              validArgs.length > 0
                ? ` -ArgumentList ${validArgs.map(quotePsArg).join(',')}`
                : '';
            const psScript = `Start-Process -FilePath ${safePath}${argListPart} -Verb RunAs`;

            (0, node_child_process__WEBPACK_IMPORTED_MODULE_1__.execFile)(
              _common_constants_adminConstants_js__WEBPACK_IMPORTED_MODULE_2__
                .ELEVATION_CMD.SHELL,
              [
                ..._common_constants_adminConstants_js__WEBPACK_IMPORTED_MODULE_2__
                  .ELEVATION_CMD.BASE_ARGS,
                psScript,
              ],
              (error, _stdout, stderr) => {
                if (!error) {
                  resolve({ ok: true, data: { launched: true } });
                  return;
                }

                const details =
                  `${error.message || ''} ${stderr || ''}`.toLowerCase();
                const isCanceled =
                  error.code ===
                    _common_constants_adminConstants_js__WEBPACK_IMPORTED_MODULE_2__
                      .ELEVATION_CMD.UAC_CANCELED_CODE ||
                  details.includes(
                    _common_constants_adminConstants_js__WEBPACK_IMPORTED_MODULE_2__
                      .ELEVATION_CMD.UAC_CANCELED_TEXT,
                  );

                if (isCanceled) {
                  resolve({ ok: true, data: { launched: false } });
                  return;
                }

                console.error(
                  '[adminChecker] Ошибка запуска процесса с повышением прав:',
                  error,
                );
                resolve({ ok: false, error: error.message });
              },
            );
          } catch (error) {
            console.error('[adminChecker] Исключение при вызове UAC:', error);
            resolve({ ok: false, error: error.message });
          }
        });
      }

      /***/
    },

    /***/ './src/OS/dirCreate.js' (
    /*!*****************************!*\
  !*** ./src/OS/dirCreate.js ***!
  \*****************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ dirCreate: () => /* binding */ dirCreate,
        /* harmony export */
      });
      /* harmony import */ var node_fs_promises__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:fs/promises */ 'node:fs/promises');
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(/*! node:path */ 'node:path');
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/OS/dirCreate.js

      /**
       * Проверяет корректность пути директории и запрещает операции внутри asar-архива.
       *
       * @param {unknown} dirPath - Путь к директории.
       * @returns {boolean} true, если путь валиден.
       */
      function isValidDirPath(dirPath) {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_2__.isNonEmptyString)(
            dirPath,
          )
        ) {
          return false;
        }

        return !node_path__WEBPACK_IMPORTED_MODULE_1__
          .normalize(dirPath)
          .toLowerCase()
          .includes('.asar');
      }

      /**
       * Создает директорию (включая родительские), если она отсутствует.
       *
       * @param {string} dirPath - Абсолютный путь к директории.
       * @returns {Promise<boolean>} true при успехе, false при ошибке.
       */
      async function dirCreate(dirPath) {
        if (!isValidDirPath(dirPath)) {
          console.error(
            '[OS:dirCreate] Некорректный путь директории:',
            dirPath,
          );
          return false;
        }

        try {
          await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.mkdir(dirPath, {
            recursive: true,
          });
          return true;
        } catch (error) {
          console.error(
            `[OS:dirCreate] Ошибка создания директории "${dirPath}":`,
            error,
          );
          return false;
        }
      }

      /***/
    },

    /***/ './src/OS/fileChecker.js' (
    /*!*******************************!*\
  !*** ./src/OS/fileChecker.js ***!
  \*******************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ fileChecker: () => /* binding */ fileChecker,
        /* harmony export */
      });
      /* harmony import */ var node_fs_promises__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:fs/promises */ 'node:fs/promises');
      // ./src/OS/fileChecker.js

      /**
       * Проверяет корректность строкового пути к файлу.
       *
       * @param {unknown} filePath - Проверяемый путь.
       * @returns {boolean} true, если путь является непустой строкой.
       */
      function isValidPath(filePath) {
        return typeof filePath === 'string' && filePath.trim().length > 0;
      }

      /**
       * Проверяет, существует ли объект по указанному пути и является ли он обычным файлом.
       * При отсутствии файла, ошибке доступа или передаче пути к директории возвращает false.
       *
       * @param {string} filePath - Абсолютный или относительный путь к файлу.
       * @returns {Promise<boolean>} true, если файл существует, иначе false.
       */
      async function fileChecker(filePath) {
        if (!isValidPath(filePath)) {
          console.error(
            '[OS:fileChecker] Передан некорректный путь:',
            filePath,
          );
          return false;
        }

        try {
          const stats =
            await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.stat(filePath);
          return stats.isFile();
        } catch (error) {
          if (error?.code !== 'ENOENT') {
            console.error(
              `[OS:fileChecker] Ошибка проверки файла "${filePath}":`,
              error,
            );
          }

          return false;
        }
      }

      /***/
    },

    /***/ './src/OS/fileCreate.js' (
    /*!******************************!*\
  !*** ./src/OS/fileCreate.js ***!
  \******************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ fileCreate: () => /* binding */ fileCreate,
        /* harmony export */
      });
      /* harmony import */ var node_fs_promises__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:fs/promises */ 'node:fs/promises');
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(/*! node:path */ 'node:path');
      // ./src/OS/fileCreate.js

      /**
       * Проверяет корректность целевого пути и защиту от записи в asar-архив.
       *
       * @param {unknown} filePath - Путь к создаваемому файлу.
       * @returns {boolean} Результат валидации пути.
       */
      function isValidTargetPath(filePath) {
        if (typeof filePath !== 'string' || filePath.trim().length === 0) {
          return false;
        }

        const normalized = node_path__WEBPACK_IMPORTED_MODULE_1__
          .normalize(filePath)
          .toLowerCase();
        return !normalized.includes('.asar');
      }

      /**
       * Создает файл по указанному пути (включая недостающие родительские директории).
       * При ошибке не выбрасывает исключение, логирует причину и возвращает false.
       *
       * @param {string} filePath - Абсолютный или относительный путь к файлу.
       * @param {string | Uint8Array} [content=''] - Содержимое файла.
       * @param {{ encoding?: BufferEncoding, overwrite?: boolean }} [options={}] - Опции записи.
       * @returns {Promise<boolean>} true при успешном создании файла, иначе false.
       */
      async function fileCreate(filePath, content = '', options = {}) {
        if (!isValidTargetPath(filePath)) {
          console.error(
            '[OS:fileCreate] Некорректный или запрещенный путь:',
            filePath,
          );
          return false;
        }

        const { encoding = 'utf8', overwrite = true } = options;

        try {
          await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.mkdir(
            node_path__WEBPACK_IMPORTED_MODULE_1__.dirname(filePath),
            { recursive: true },
          );
          const flag = overwrite ? 'w' : 'wx';
          await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.writeFile(
            filePath,
            content,
            { encoding, flag },
          );
          return true;
        } catch (error) {
          console.error(
            `[OS:fileCreate] Ошибка создания файла "${filePath}":`,
            error,
          );
          return false;
        }
      }

      /***/
    },

    /***/ './src/OS/fileDelete.js' (
    /*!******************************!*\
  !*** ./src/OS/fileDelete.js ***!
  \******************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ fileDelete: () => /* binding */ fileDelete,
        /* harmony export */
      });
      /* harmony import */ var node_fs_promises__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:fs/promises */ 'node:fs/promises');
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(/*! node:path */ 'node:path');
      // ./src/OS/fileDelete.js

      /**
       * Проверяет корректность пути и запрещает операции внутри asar-архива.
       *
       * @param {unknown} filePath - Путь к удаляемому файлу.
       * @returns {boolean} Результат валидации пути.
       */
      function isValidTargetPath(filePath) {
        if (typeof filePath !== 'string' || filePath.trim().length === 0) {
          return false;
        }

        const normalized = node_path__WEBPACK_IMPORTED_MODULE_1__
          .normalize(filePath)
          .toLowerCase();
        return !normalized.includes('.asar');
      }

      /**
       * Удаляет файл по указанному пути.
       * Если файл уже отсутствует (ENOENT), операция считается успешно выполненной.
       *
       * @param {string} filePath - Путь к файлу.
       * @returns {Promise<boolean>} true при успешном удалении или отсутствии файла, иначе false.
       */
      async function fileDelete(filePath) {
        if (!isValidTargetPath(filePath)) {
          console.error(
            '[OS:fileDelete] Некорректный или запрещенный путь:',
            filePath,
          );
          return false;
        }

        try {
          await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.unlink(filePath);
          return true;
        } catch (error) {
          if (error?.code === 'ENOENT') {
            return true;
          }

          console.error(
            `[OS:fileDelete] Ошибка удаления файла "${filePath}":`,
            error,
          );
          return false;
        }
      }

      /***/
    },

    /***/ './src/OS/fileReader.js' (
    /*!******************************!*\
  !*** ./src/OS/fileReader.js ***!
  \******************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ fileReader: () => /* binding */ fileReader,
        /* harmony export */
      });
      /* harmony import */ var node_fs_promises__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:fs/promises */ 'node:fs/promises');
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/OS/fileReader.js

      /**
       * Читает текстовый файл по указанному пути.
       *
       * @param {string} filePath - Путь к файлу.
       * @param {BufferEncoding} [encoding='utf8'] - Кодировка чтения.
       * @returns {Promise<{ ok: true, data: string } | { ok: false, error: string }>} Результат чтения.
       */
      async function fileReader(filePath, encoding = 'utf8') {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__.isNonEmptyString)(
            filePath,
          )
        ) {
          return { ok: false, error: 'Передан некорректный путь к файлу' };
        }

        try {
          const content =
            await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.readFile(
              filePath,
              { encoding },
            );
          return { ok: true, data: content };
        } catch (error) {
          console.error(
            `[OS:fileReader] Ошибка чтения файла "${filePath}":`,
            error,
          );
          return {
            ok: false,
            error:
              error instanceof Error ? error.message : 'Ошибка чтения файла',
          };
        }
      }

      /***/
    },

    /***/ './src/backEnd/adminState.js' (
    /*!***********************************!*\
  !*** ./src/backEnd/adminState.js ***!
  \***********************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ resolveAdminStartup: () =>
          /* binding */ resolveAdminStartup,
        /* harmony export */
      });
      /* harmony import */ var electron__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! electron */ 'electron');
      /* harmony import */ var _OS_adminChecker_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/OS/adminChecker.js */ './src/OS/adminChecker.js',
        );
      /* harmony import */ var _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/common/modules/appState.js */ './src/common/modules/appState.js',
        );
      // ./src/backEnd/adminState.js

      /**
       * Выполняет стартовую проверку прав администратора и запрашивает перезапуск через UAC при их отсутствии.
       *
       * @returns {Promise<{ ok: boolean, data: { isAdmin: boolean, shouldQuit: boolean } }>} Итог проверки.
       */
      async function resolveAdminStartup() {
        try {
          const checkResult = await (0,
          _OS_adminChecker_js__WEBPACK_IMPORTED_MODULE_1__.hasAdminRights)();

          if (checkResult.ok && checkResult.data === true) {
            (0,
            _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_2__.setIsAdmin)(
              true,
            );
            return { ok: true, data: { isAdmin: true, shouldQuit: false } };
          }

          // В dev-режиме (npm start) перезапуск electron.exe оторвет процесс от webpack dev-server
          if (!electron__WEBPACK_IMPORTED_MODULE_0__.app.isPackaged) {
            (0,
            _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_2__.setIsAdmin)(
              false,
            );
            return { ok: true, data: { isAdmin: false, shouldQuit: false } };
          }

          const elevateResult = await (0,
          _OS_adminChecker_js__WEBPACK_IMPORTED_MODULE_1__.relaunchElevated)(
            process.execPath,
            process.argv.slice(1),
          );

          if (elevateResult.ok && elevateResult.data?.launched) {
            return { ok: true, data: { isAdmin: false, shouldQuit: true } };
          }

          (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_2__.setIsAdmin)(
            false,
          );
          return { ok: true, data: { isAdmin: false, shouldQuit: false } };
        } catch (error) {
          console.error(
            '[adminState] Ошибка при разрешении прав администратора:',
            error,
          );
          (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_2__.setIsAdmin)(
            false,
          );
          return { ok: true, data: { isAdmin: false, shouldQuit: false } };
        }
      }

      /***/
    },

    /***/ './src/backEnd/jsonValidator.js' (
    /*!**************************************!*\
  !*** ./src/backEnd/jsonValidator.js ***!
  \**************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ parseJsonObject: () =>
          /* binding */ parseJsonObject,
        /* harmony export */ validateAppState: () =>
          /* binding */ validateAppState,
        /* harmony export */
      });
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/backEnd/jsonValidator.js

      /**
       * Безопасно парсит JSON-строку и проверяет, что результат является объектом.
       *
       * @param {unknown} rawJson - Исходная JSON-строка.
       * @returns {{ ok: true, data: Record<string, unknown> } | { ok: false, error: string }} Результат парсинга.
       */
      function parseJsonObject(rawJson) {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_0__.isNonEmptyString)(
            rawJson,
          )
        ) {
          return { ok: false, error: 'Пустое или нестроковое содержимое JSON' };
        }

        try {
          const parsed = JSON.parse(rawJson);
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return { ok: false, error: 'JSON не является объектом' };
          }

          return { ok: true, data: parsed };
        } catch (error) {
          return {
            ok: false,
            error:
              error instanceof Error ? error.message : 'Ошибка синтаксиса JSON',
          };
        }
      }

      /**
       * Валидирует структуру объекта состояния приложения (appState.json).
       *
       * @param {unknown} data - Распарсенный объект.
       * @returns {{ ok: true, data: { pid: number, isAdmin: boolean, esiServiceIsAvailable: boolean } } | { ok: false, error: string }} Результат валидации.
       */
      function validateAppState(data) {
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
          return { ok: false, error: 'Некорректная структура appState' };
        }

        if (!Number.isInteger(data.pid) || data.pid <= 0) {
          return { ok: false, error: 'Поле pid отсутствует или некорректно' };
        }

        if (typeof data.isAdmin !== 'boolean') {
          return { ok: false, error: 'Поле isAdmin должно быть boolean' };
        }

        if (typeof data.esiServiceIsAvailable !== 'boolean') {
          return {
            ok: false,
            error: 'Поле esiServiceIsAvailable должно быть boolean',
          };
        }

        return { ok: true, data };
      }

      /***/
    },

    /***/ './src/backEnd/modules/settingsStorage.js' (
    /*!************************************************!*\
  !*** ./src/backEnd/modules/settingsStorage.js ***!
  \************************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ buildInitialDefaultSettings: () =>
          /* binding */ buildInitialDefaultSettings,
        /* harmony export */ readAndValidateSettings: () =>
          /* binding */ readAndValidateSettings,
        /* harmony export */ saveUserSettings: () =>
          /* binding */ saveUserSettings,
        /* harmony export */
      });
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:path */ 'node:path');
      /* harmony import */ var _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/OS/fileChecker.js */ './src/OS/fileChecker.js',
        );
      /* harmony import */ var _OS_fileDelete_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(/*! @/OS/fileDelete.js */ './src/OS/fileDelete.js');
      /* harmony import */ var _OS_fileReader_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(/*! @/OS/fileReader.js */ './src/OS/fileReader.js');
      /* harmony import */ var _backEnd_jsonValidator_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(
          /*! @/backEnd/jsonValidator.js */ './src/backEnd/jsonValidator.js',
        );
      /* harmony import */ var _backEnd_modules_settingsValidator_js__WEBPACK_IMPORTED_MODULE_5__ =
        __webpack_require__(
          /*! @/backEnd/modules/settingsValidator.js */ './src/backEnd/modules/settingsValidator.js',
        );
      /* harmony import */ var _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_6__ =
        __webpack_require__(
          /*! @/backEnd/modules/workspaceFiles.js */ './src/backEnd/modules/workspaceFiles.js',
        );
      /* harmony import */ var _common_constants_gameConstants_js__WEBPACK_IMPORTED_MODULE_7__ =
        __webpack_require__(
          /*! @/common/constants/gameConstants.js */ './src/common/constants/gameConstants.js',
        );
      /* harmony import */ var _common_constants_defaultSettings_js__WEBPACK_IMPORTED_MODULE_8__ =
        __webpack_require__(
          /*! @/common/constants/defaultSettings.js */ './src/common/constants/defaultSettings.js',
        );
      /* harmony import */ var _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_9__ =
        __webpack_require__(
          /*! @/common/modules/appState.js */ './src/common/modules/appState.js',
        );
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_10__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/backEnd/modules/settingsStorage.js

      /**
       * Возвращает стандартный путь к лаунчеру EVE Online, если файл существует на диске.
       *
       * @returns {Promise<string>} Полный путь к exe лаунчера или пустая строка.
       */
      async function resolveDefaultEveLauncherPath() {
        const localAppData = process.env.LOCALAPPDATA;
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_10__.isNonEmptyString)(
            localAppData,
          )
        ) {
          return '';
        }

        const candidatePath = node_path__WEBPACK_IMPORTED_MODULE_0__.join(
          localAppData,
          _common_constants_gameConstants_js__WEBPACK_IMPORTED_MODULE_7__
            .EVE_ONLINE.LAUNCHER_REL_PATH,
        );
        return (await (0,
        _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_1__.fileChecker)(
          candidatePath,
        ))
          ? candidatePath
          : '';
      }

      /**
       * Формирует объект настроек по умолчанию с автоопределением пути к лаунчеру EVE.
       *
       * @returns {Promise<Record<string, any>>} Объект дефолтных настроек.
       */
      async function buildInitialDefaultSettings() {
        const defaults = (0,
        _common_constants_defaultSettings_js__WEBPACK_IMPORTED_MODULE_8__.createDefaultSettings)();
        defaults.system.eveFolderPath = await resolveDefaultEveLauncherPath();
        return defaults;
      }

      /**
       * Читает и валидирует файл settings.json с диска.
       *
       * @param {string} settingsPath - Путь к файлу settings.json.
       * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Итог чтения.
       */
      async function readAndValidateSettings(settingsPath) {
        const readResult = await (0,
        _OS_fileReader_js__WEBPACK_IMPORTED_MODULE_3__.fileReader)(
          settingsPath,
        );
        if (!readResult.ok) {
          return { ok: false, error: readResult.error };
        }

        const parsedResult = (0,
        _backEnd_jsonValidator_js__WEBPACK_IMPORTED_MODULE_4__.parseJsonObject)(
          readResult.data,
        );
        if (!parsedResult.ok) {
          return { ok: false, error: parsedResult.error };
        }

        return (0,
        _backEnd_modules_settingsValidator_js__WEBPACK_IMPORTED_MODULE_5__.validateUserSettings)(
          parsedResult.data,
        );
      }

      /**
       * Валидирует, удаляет устаревший settings.json (при наличии) и создаёт новый файл настроек.
       *
       * @param {Record<string, any>} candidate - Объект настроек для сохранения.
       * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Итог записи.
       */
      async function saveUserSettings(candidate) {
        const validation = (0,
        _backEnd_modules_settingsValidator_js__WEBPACK_IMPORTED_MODULE_5__.validateUserSettings)(
          candidate,
        );
        if (!validation.ok) {
          return { ok: false, error: validation.error };
        }

        const workDir = (0,
        _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_9__.getWorkDirPath)();
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_10__.isNonEmptyString)(
            workDir,
          )
        ) {
          return { ok: false, error: 'Рабочая директория не инициализирована' };
        }

        const { settingsPath } = (0,
        _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_6__.resolveWorkspaceFilePaths)(
          workDir,
        );
        if (
          await (0,
          _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_1__.fileChecker)(
            settingsPath,
          )
        ) {
          await (0, _OS_fileDelete_js__WEBPACK_IMPORTED_MODULE_2__.fileDelete)(
            settingsPath,
          );
        }

        return await (0,
        _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_6__.writeSettingsFile)(
          settingsPath,
          validation.data,
        );
      }

      /***/
    },

    /***/ './src/backEnd/modules/settingsValidator.js' (
    /*!**************************************************!*\
  !*** ./src/backEnd/modules/settingsValidator.js ***!
  \**************************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ validateUserSettings: () =>
          /* binding */ validateUserSettings,
        /* harmony export */
      });
      /* harmony import */ var _common_constants_defaultSettings_js__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(
          /*! @/common/constants/defaultSettings.js */ './src/common/constants/defaultSettings.js',
        );
      // ./src/backEnd/modules/settingsValidator.js

      /**
       * Проверяет, что значение является простым объектом.
       *
       * @param {unknown} value - Проверяемое значение.
       * @returns {value is Record<string, unknown>} true, если это plain object.
       */
      function isPlainObject(value) {
        return (
          Boolean(value) && typeof value === 'object' && !Array.isArray(value)
        );
      }

      /**
       * Рекурсивно сверяет структуру и типы ключей объекта с эталонной схемой.
       *
       * @param {Record<string, unknown>} target - Проверяемый объект.
       * @param {Record<string, unknown>} schema - Эталонный объект.
       * @param {string} [prefix=''] - Путь к текущему полю для диагностики.
       * @returns {{ ok: true } | { ok: false, error: string }} Результат проверки.
       */
      function validateAgainstSchema(target, schema, prefix = '') {
        for (const [key, expectedValue] of Object.entries(schema)) {
          const fieldPath = prefix ? `${prefix}.${key}` : key;
          if (!(key in target)) {
            return {
              ok: false,
              error: `Отсутствует обязательный ключ: ${fieldPath}`,
            };
          }

          const actualValue = target[key];
          if (isPlainObject(expectedValue)) {
            if (!isPlainObject(actualValue)) {
              return {
                ok: false,
                error: `Поле ${fieldPath} должно быть объектом`,
              };
            }
            const nested = validateAgainstSchema(
              actualValue,
              expectedValue,
              fieldPath,
            );
            if (!nested.ok) return nested;
          } else if (typeof actualValue !== typeof expectedValue) {
            return { ok: false, error: `Некорректный тип поля: ${fieldPath}` };
          }
        }
        return { ok: true };
      }

      /**
       * Валидирует структуру пользовательских настроек (settings.json).
       *
       * @param {unknown} data - Распарсенный объект из settings.json.
       * @returns {{ ok: true, data: Record<string, any> } | { ok: false, error: string }} Результат валидации.
       */
      function validateUserSettings(data) {
        if (!isPlainObject(data)) {
          return {
            ok: false,
            error: 'Некорректная корневая структура settings.json',
          };
        }

        const schemaCheck = validateAgainstSchema(
          data,
          _common_constants_defaultSettings_js__WEBPACK_IMPORTED_MODULE_0__.DEFAULT_SETTINGS,
        );
        if (!schemaCheck.ok) {
          return schemaCheck;
        }

        if (
          !Number.isInteger(data.system.countTryLoadZip) ||
          data.system.countTryLoadZip < 1
        ) {
          return {
            ok: false,
            error: 'Поле system.countTryLoadZip должно быть целым числом >= 1',
          };
        }

        return { ok: true, data };
      }

      /***/
    },

    /***/ './src/backEnd/modules/userSettings.js' (
    /*!*********************************************!*\
  !*** ./src/backEnd/modules/userSettings.js ***!
  \*********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ initUserSettings: () =>
          /* binding */ initUserSettings,
        /* harmony export */ loadCurrentSettings: () =>
          /* binding */ loadCurrentSettings,
        /* harmony export */ saveUserSettings: () =>
          /* reexport safe */ _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_1__.saveUserSettings,
        /* harmony export */
      });
      /* harmony import */ var _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(
          /*! @/OS/fileChecker.js */ './src/OS/fileChecker.js',
        );
      /* harmony import */ var _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/backEnd/modules/settingsStorage.js */ './src/backEnd/modules/settingsStorage.js',
        );
      /* harmony import */ var _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/backEnd/modules/workspaceFiles.js */ './src/backEnd/modules/workspaceFiles.js',
        );
      /* harmony import */ var _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(
          /*! @/common/modules/appState.js */ './src/common/modules/appState.js',
        );
      /* harmony import */ var _electron_notification_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(
          /*! @/electron/notification.js */ './src/electron/notification.js',
        );
      /* harmony import */ var _electron_window_js__WEBPACK_IMPORTED_MODULE_5__ =
        __webpack_require__(
          /*! @/electron/window.js */ './src/electron/window.js',
        );
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_6__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/backEnd/modules/userSettings.js

      /**
       * Загружает актуальные настройки с диска (или формирует default, если файла ещё нет).
       *
       * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Объект настроек.
       */
      async function loadCurrentSettings() {
        const workDir = (0,
        _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_3__.getWorkDirPath)();
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_6__.isNonEmptyString)(
            workDir,
          )
        ) {
          return {
            ok: true,
            data: await (0,
            _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_1__.buildInitialDefaultSettings)(),
          };
        }

        const { settingsPath } = (0,
        _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_2__.resolveWorkspaceFilePaths)(
          workDir,
        );
        if (
          !(await (0,
          _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_0__.fileChecker)(
            settingsPath,
          ))
        ) {
          return {
            ok: true,
            data: await (0,
            _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_1__.buildInitialDefaultSettings)(),
          };
        }

        const checkResult = await (0,
        _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_1__.readAndValidateSettings)(
          settingsPath,
        );
        return checkResult.ok
          ? { ok: true, data: checkResult.data }
          : {
              ok: true,
              data: await (0,
              _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_1__.buildInitialDefaultSettings)(),
            };
      }

      /**
       * Выполняет проверку 1-го запуска и загрузку конфигурации при старте приложения.
       *
       * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Актуальные настройки для применения.
       */
      async function initUserSettings() {
        try {
          const workDir = (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_3__.getWorkDirPath)();
          if (
            !(0,
            _common_helpers_js__WEBPACK_IMPORTED_MODULE_6__.isNonEmptyString)(
              workDir,
            )
          ) {
            return {
              ok: false,
              error: 'Рабочая директория не инициализирована',
            };
          }

          const { settingsPath } = (0,
          _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_2__.resolveWorkspaceFilePaths)(
            workDir,
          );
          if (
            await (0,
            _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_0__.fileChecker)(
              settingsPath,
            )
          ) {
            const checkResult = await (0,
            _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_1__.readAndValidateSettings)(
              settingsPath,
            );
            if (checkResult.ok) {
              return { ok: true, data: checkResult.data };
            }

            (0,
            _electron_notification_js__WEBPACK_IMPORTED_MODULE_4__.showSystemNotification)(
              'Ошибка конфигурации eveboost',
              'Файл settings.json повреждён или неполный. Настройки сброшены по умолчанию.',
            );
            return await (0,
            _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_1__.saveUserSettings)(
              await (0,
              _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_1__.buildInitialDefaultSettings)(),
            );
          }

          const savedFromUi = await (0,
          _electron_window_js__WEBPACK_IMPORTED_MODULE_5__.openSettingsAndWait)();
          if (savedFromUi) {
            return { ok: true, data: savedFromUi };
          }

          return await (0,
          _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_1__.saveUserSettings)(
            await (0,
            _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_1__.buildInitialDefaultSettings)(),
          );
        } catch (error) {
          console.error('[userSettings] Ошибка инициализации настроек:', error);
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Неизвестная ошибка настроек',
          };
        }
      }

      /***/
    },

    /***/ './src/backEnd/modules/workspaceFiles.js' (
    /*!***********************************************!*\
  !*** ./src/backEnd/modules/workspaceFiles.js ***!
  \***********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ removeWorkspaceFiles: () =>
          /* binding */ removeWorkspaceFiles,
        /* harmony export */ resolveWorkspaceFilePaths: () =>
          /* binding */ resolveWorkspaceFilePaths,
        /* harmony export */ writeFreshAppState: () =>
          /* binding */ writeFreshAppState,
        /* harmony export */ writeSettingsFile: () =>
          /* binding */ writeSettingsFile,
        /* harmony export */
      });
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:path */ 'node:path');
      /* harmony import */ var _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/common/constants/appConstants.js */ './src/common/constants/appConstants.js',
        );
      /* harmony import */ var _common_constants_defaultSettings_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/common/constants/defaultSettings.js */ './src/common/constants/defaultSettings.js',
        );
      /* harmony import */ var _OS_fileCreate_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(/*! @/OS/fileCreate.js */ './src/OS/fileCreate.js');
      /* harmony import */ var _OS_fileDelete_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(/*! @/OS/fileDelete.js */ './src/OS/fileDelete.js');
      // ./src/backEnd/modules/workspaceFiles.js

      /**
       * Возвращает абсолютные пути к файлам в рабочей директории.
       *
       * @param {string} workDir - Путь к рабочей директории.
       * @returns {{ appStatePath: string, pidsListPath: string, settingsPath: string }} Объект путей.
       */
      function resolveWorkspaceFilePaths(workDir) {
        return {
          appStatePath: node_path__WEBPACK_IMPORTED_MODULE_0__.join(
            workDir,
            _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_1__
              .WORKSPACE_FILES.APP_STATE,
          ),
          pidsListPath: node_path__WEBPACK_IMPORTED_MODULE_0__.join(
            workDir,
            _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_1__
              .WORKSPACE_FILES.PIDS_LIST,
          ),
          settingsPath: node_path__WEBPACK_IMPORTED_MODULE_0__.join(
            workDir,
            _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_1__
              .WORKSPACE_FILES.SETTINGS,
          ),
        };
      }

      /**
       * Удаляет остаточные или временные файлы из рабочей директории.
       *
       * @param {string[]} filePaths - Список путей для удаления.
       * @returns {Promise<boolean>} true, если все файлы успешно удалены или отсутствовали.
       */
      async function removeWorkspaceFiles(filePaths) {
        const results = await Promise.all(
          filePaths.map((targetPath) =>
            (0, _OS_fileDelete_js__WEBPACK_IMPORTED_MODULE_4__.fileDelete)(
              targetPath,
            ),
          ),
        );
        return results.every(Boolean);
      }

      /**
       * Создаёт или перезаписывает appState.json актуальными данными запуска.
       *
       * @param {string} appStatePath - Путь к appState.json.
       * @param {{ pid: number, isAdmin: boolean }} params - Параметры запуска.
       * @returns {Promise<{ ok: true, data: Record<string, unknown> } | { ok: false, error: string }>} Итог записи.
       */
      async function writeFreshAppState(appStatePath, params) {
        const freshState = (0,
        _common_constants_defaultSettings_js__WEBPACK_IMPORTED_MODULE_2__.createDefaultAppState)(
          params,
        );
        const serialized = JSON.stringify(freshState, null, 2);
        const created = await (0,
        _OS_fileCreate_js__WEBPACK_IMPORTED_MODULE_3__.fileCreate)(
          appStatePath,
          serialized,
          {
            overwrite: true,
          },
        );

        if (!created) {
          return { ok: false, error: 'Не удалось записать appState.json' };
        }

        return { ok: true, data: freshState };
      }

      /**
       * Записывает конфигурацию настроек в settings.json.
       *
       * @param {string} settingsPath - Путь к файлу settings.json.
       * @param {Record<string, any>} settings - Объект настроек.
       * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Итог записи.
       */
      async function writeSettingsFile(settingsPath, settings) {
        const serialized = JSON.stringify(settings, null, 2);
        const created = await (0,
        _OS_fileCreate_js__WEBPACK_IMPORTED_MODULE_3__.fileCreate)(
          settingsPath,
          serialized,
          {
            overwrite: true,
          },
        );

        if (!created) {
          return { ok: false, error: 'Не удалось записать settings.json' };
        }

        return { ok: true, data: settings };
      }

      /***/
    },

    /***/ './src/backEnd/modules/workspaceState.js' (
    /*!***********************************************!*\
  !*** ./src/backEnd/modules/workspaceState.js ***!
  \***********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ cleanupWorkspaceState: () =>
          /* binding */ cleanupWorkspaceState,
        /* harmony export */ initWorkspaceState: () =>
          /* binding */ initWorkspaceState,
        /* harmony export */
      });
      /* harmony import */ var _electron_appPaths_js__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(
          /*! @/electron/appPaths.js */ './src/electron/appPaths.js',
        );
      /* harmony import */ var _OS_dirCreate_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(/*! @/OS/dirCreate.js */ './src/OS/dirCreate.js');
      /* harmony import */ var _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/OS/fileChecker.js */ './src/OS/fileChecker.js',
        );
      /* harmony import */ var _OS_fileReader_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(/*! @/OS/fileReader.js */ './src/OS/fileReader.js');
      /* harmony import */ var _backEnd_jsonValidator_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(
          /*! @/backEnd/jsonValidator.js */ './src/backEnd/jsonValidator.js',
        );
      /* harmony import */ var _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_5__ =
        __webpack_require__(
          /*! @/backEnd/modules/workspaceFiles.js */ './src/backEnd/modules/workspaceFiles.js',
        );
      /* harmony import */ var _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__ =
        __webpack_require__(
          /*! @/common/modules/appState.js */ './src/common/modules/appState.js',
        );
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_7__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/backEnd/modules/workspaceState.js

      /**
       * Читает и проверяет существующий appState.json на принадлежность текущему процессу.
       *
       * @param {string} appStatePath - Путь к файлу appState.json.
       * @param {number} currentPid - PID текущего процесса.
       * @returns {Promise<{ valid: boolean, state?: Record<string, unknown> }>} Результат проверки.
       */
      async function inspectExistingAppState(appStatePath, currentPid) {
        const readResult = await (0,
        _OS_fileReader_js__WEBPACK_IMPORTED_MODULE_3__.fileReader)(
          appStatePath,
        );
        if (!readResult.ok) {
          return { valid: false };
        }

        const parsedResult = (0,
        _backEnd_jsonValidator_js__WEBPACK_IMPORTED_MODULE_4__.parseJsonObject)(
          readResult.data,
        );
        if (!parsedResult.ok) {
          return { valid: false };
        }

        const validResult = (0,
        _backEnd_jsonValidator_js__WEBPACK_IMPORTED_MODULE_4__.validateAppState)(
          parsedResult.data,
        );
        if (!validResult.ok || validResult.data.pid !== currentPid) {
          return { valid: false };
        }

        return { valid: true, state: validResult.data };
      }

      /**
       * Определяет рабочую директорию (%AppData%\eveboost), проверяет или создаёт appState.json,
       * очищает битые остатки от предыдущих запусков и сохраняет состояние в памяти.
       *
       * @returns {Promise<{ ok: true, data: { workDir: string, state: Record<string, unknown> } } | { ok: false, error: string }>} Итог инициализации.
       */
      async function initWorkspaceState() {
        try {
          const dirResult = (0,
          _electron_appPaths_js__WEBPACK_IMPORTED_MODULE_0__.getUserDataDir)();
          if (!dirResult.ok) {
            return { ok: false, error: dirResult.error };
          }

          const workDir = dirResult.data;
          if (
            !(await (0,
            _OS_dirCreate_js__WEBPACK_IMPORTED_MODULE_1__.dirCreate)(workDir))
          ) {
            return {
              ok: false,
              error: `Не удалось создать рабочую папку: ${workDir}`,
            };
          }

          (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setWorkDirPath)(
            workDir,
          );

          const { appStatePath, pidsListPath } = (0,
          _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_5__.resolveWorkspaceFilePaths)(
            workDir,
          );
          const currentPid = process.pid;
          const isAdmin = (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.getIsAdmin)();
          const exists = await (0,
          _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_2__.fileChecker)(
            appStatePath,
          );

          if (exists) {
            const inspection = await inspectExistingAppState(
              appStatePath,
              currentPid,
            );
            if (inspection.valid && inspection.state) {
              const syncedState = { ...inspection.state, isAdmin };
              (0,
              _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setRuntimeState)(
                syncedState,
              );
              return { ok: true, data: { workDir, state: syncedState } };
            }

            await (0,
            _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_5__.removeWorkspaceFiles)(
              [pidsListPath, appStatePath],
            );
          }

          const writeResult = await (0,
          _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_5__.writeFreshAppState)(
            appStatePath,
            {
              pid: currentPid,
              isAdmin,
            },
          );
          if (!writeResult.ok) {
            return { ok: false, error: writeResult.error };
          }

          (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setRuntimeState)(
            writeResult.data,
          );
          return { ok: true, data: { workDir, state: writeResult.data } };
        } catch (error) {
          console.error(
            '[workspaceState] Ошибка инициализации рабочей среды:',
            error,
          );
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Неизвестная ошибка инициализации',
          };
        }
      }

      /**
       * Гарантированно очищает временные файлы (appState.json, pidsList.json) при выходе.
       *
       * @returns {Promise<boolean>} true при успешной очистке.
       */
      async function cleanupWorkspaceState() {
        try {
          let workDir = (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.getWorkDirPath)();
          if (
            !(0,
            _common_helpers_js__WEBPACK_IMPORTED_MODULE_7__.isNonEmptyString)(
              workDir,
            )
          ) {
            const dirResult = (0,
            _electron_appPaths_js__WEBPACK_IMPORTED_MODULE_0__.getUserDataDir)();
            if (!dirResult.ok) {
              return false;
            }
            workDir = dirResult.data;
          }

          const { appStatePath, pidsListPath } = (0,
          _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_5__.resolveWorkspaceFilePaths)(
            workDir,
          );
          const cleaned = await (0,
          _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_5__.removeWorkspaceFiles)(
            [appStatePath, pidsListPath],
          );
          (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setRuntimeState)(
            null,
          );
          return cleaned;
        } catch (error) {
          console.error(
            '[workspaceState] Ошибка очистки временных файлов:',
            error,
          );
          return false;
        }
      }

      /***/
    },

    /***/ './src/common/constants/adminConstants.js' (
    /*!************************************************!*\
  !*** ./src/common/constants/adminConstants.js ***!
  \************************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ ADMIN_CHECK_CMD: () =>
          /* binding */ ADMIN_CHECK_CMD,
        /* harmony export */ ELEVATION_CMD: () => /* binding */ ELEVATION_CMD,
        /* harmony export */ LIMITED_MODE_NOTICE: () =>
          /* binding */ LIMITED_MODE_NOTICE,
        /* harmony export */
      });
      // ./src/common/constants/adminConstants.js

      /**
       * Константы для проверки прав администратора и перезапуска с повышением привилегий.
       */
      const ADMIN_CHECK_CMD = Object.freeze({
        WIN_COMMAND: 'fltmc.exe',
        WIN_ARGS: Object.freeze([]),
        TIMEOUT_MS: 3000,
      });

      const ELEVATION_CMD = Object.freeze({
        SHELL: 'powershell.exe',
        BASE_ARGS: Object.freeze([
          '-NoProfile',
          '-NonInteractive',
          '-WindowStyle',
          'Hidden',
          '-Command',
        ]),
        UAC_CANCELED_CODE: 1223,
        UAC_CANCELED_TEXT: 'canceled by the user',
      });

      const LIMITED_MODE_NOTICE = Object.freeze({
        TITLE: 'eveboost — ограниченный режим',
        BODY: 'Приложение запущено без прав администратора. Часть системных функций будет недоступна.',
      });

      /***/
    },

    /***/ './src/common/constants/appConstants.js' (
    /*!**********************************************!*\
  !*** ./src/common/constants/appConstants.js ***!
  \**********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ APP_CONFIG: () => /* binding */ APP_CONFIG,
        /* harmony export */ TRAY_LABELS: () => /* binding */ TRAY_LABELS,
        /* harmony export */ WINDOW_CONFIG: () => /* binding */ WINDOW_CONFIG,
        /* harmony export */ WORKSPACE_FILES: () =>
          /* binding */ WORKSPACE_FILES,
        /* harmony export */
      });
      // ./src/common/constants/appConstants.js

      /**
       * Общие константы приложения и системного трея.
       */
      const APP_CONFIG = Object.freeze({
        NAME: 'eveboost',
        TRAY_TOOLTIP: 'eveboost — фоновый режим',
      });

      const WORKSPACE_FILES = Object.freeze({
        APP_STATE: 'appState.json',
        PIDS_LIST: 'pidsList.json',
        SETTINGS: 'settings.json',
      });

      const TRAY_LABELS = Object.freeze({
        QUIT_APP: 'Завершить работу',
      });

      const WINDOW_CONFIG = Object.freeze({
        WIDTH: 900,
        HEIGHT: 650,
        SHOW_ON_CREATE: false,
      });

      /***/
    },

    /***/ './src/common/constants/defaultSettings.js' (
    /*!*************************************************!*\
  !*** ./src/common/constants/defaultSettings.js ***!
  \*************************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ DEFAULT_SETTINGS: () =>
          /* binding */ DEFAULT_SETTINGS,
        /* harmony export */ createDefaultAppState: () =>
          /* binding */ createDefaultAppState,
        /* harmony export */ createDefaultSettings: () =>
          /* binding */ createDefaultSettings,
        /* harmony export */
      });
      // ./src/common/constants/defaultSettings.js

      /**
       * Создаёт дефолтный объект состояния запуска приложения для appState.json.
       *
       * @param {{ pid?: number, isAdmin?: boolean }} [overrides={}] - Динамические параметры запуска.
       * @returns {{
       *   pid: number,
       *   isAdmin: boolean,
       *   esiServiceIsAvailable: boolean
       * }} Объект начального состояния.
       */
      function createDefaultAppState(overrides = {}) {
        return {
          pid: Number.isInteger(overrides.pid) ? overrides.pid : 0,
          isAdmin: Boolean(overrides.isAdmin),
          esiServiceIsAvailable: false,
        };
      }

      const DEFAULT_SETTINGS = Object.freeze({
        preload: Object.freeze({
          maxRamBudgetMb: 5120,
          startupRamBudgetMb: 2560,
          batchSize: 64,
          batchPauseMs: 1,
          chunkSizeMb: 8,
        }),
        location: Object.freeze({
          pollIntervalMs: 2500,
          settleDelayMs: 5000,
        }),
        cpu: Object.freeze({
          pollIntervalMs: 5000,
          minPhysicalCores: 4,
          singleClientCores: 2,
          multiClientCores: 3,
        }),
        system: Object.freeze({
          autoLaunchEve: true,
          autoUpdate: true,
          countTryLoadZip: 3,
          esiTimeoutMs: 10000,
          duplicateExitDelayMs: 1500,
          eveFolderPath: '',
        }),
        logging: Object.freeze({
          enabled: true,
          fileName: 'eveboost.log',
          maxSizeMb: 5,
        }),
      });

      /**
       * Создаёт изменяемую глубокую копию настроек по умолчанию.
       *
       * @returns {Record<string, any>} Копия DEFAULT_SETTINGS.
       */
      function createDefaultSettings() {
        return structuredClone(DEFAULT_SETTINGS);
      }

      /***/
    },

    /***/ './src/common/constants/gameConstants.js' (
    /*!***********************************************!*\
  !*** ./src/common/constants/gameConstants.js ***!
  \***********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ EVE_ONLINE: () => /* binding */ EVE_ONLINE,
        /* harmony export */
      });
      // ./src/common/constants/gameConstants.js

      /**
       * Константы, связанные с клиентом и лаунчером EVE Online.
       */
      const EVE_ONLINE = Object.freeze({
        LAUNCHER_REL_PATH: 'eve-online\\eve-online.exe',
        LAUNCHER_EXE_NAME: 'eve-online.exe',
      });

      /***/
    },

    /***/ './src/common/constants/ipcConstants.js' (
    /*!**********************************************!*\
  !*** ./src/common/constants/ipcConstants.js ***!
  \**********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ IPC_CHANNELS: () => /* binding */ IPC_CHANNELS,
        /* harmony export */
      });
      // ./src/common/constants/ipcConstants.js

      /**
       * Каналы IPC для взаимодействия между главным процессом и рендерером.
       */
      const IPC_CHANNELS = Object.freeze({
        APP_QUIT: 'app:quit',
        APP_GET_ADMIN_STATUS: 'app:get-admin-status',
        SETTINGS_GET: 'settings:get',
        SETTINGS_SAVE: 'settings:save',
        SETTINGS_SELECT_EVE_PATH: 'settings:select-eve-path',
      });

      /***/
    },

    /***/ './src/common/helpers.js' (
    /*!*******************************!*\
  !*** ./src/common/helpers.js ***!
  \*******************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ isNonEmptyString: () =>
          /* binding */ isNonEmptyString,
        /* harmony export */
      });
      // ./src/common/helpers.js
      /**
       * Проверяет, является ли значение непустой строкой (с учётом пробелов).
       *
       * @param {unknown} value - Проверяемое значение.
       * @returns {value is string} True, если это непустая строка.
       */
      function isNonEmptyString(value) {
        return typeof value === 'string' && value.trim().length > 0;
      }

      /***/
    },

    /***/ './src/common/modules/appState.js' (
    /*!****************************************!*\
  !*** ./src/common/modules/appState.js ***!
  \****************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ getIsAdmin: () => /* binding */ getIsAdmin,
        /* harmony export */ getRuntimeState: () =>
          /* binding */ getRuntimeState,
        /* harmony export */ getWorkDirPath: () => /* binding */ getWorkDirPath,
        /* harmony export */ setIsAdmin: () => /* binding */ setIsAdmin,
        /* harmony export */ setRuntimeState: () =>
          /* binding */ setRuntimeState,
        /* harmony export */ setWorkDirPath: () => /* binding */ setWorkDirPath,
        /* harmony export */
      });
      // ./src/common/modules/appState.js

      let isAdmin = false;
      let workDirPath = '';
      let runtimeState = null;

      /**
       * Сохраняет статус прав администратора в памяти.
       *
       * @param {boolean} value - Новое значение флага прав администратора.
       */
      function setIsAdmin(value) {
        isAdmin = Boolean(value);
        if (runtimeState && typeof runtimeState === 'object') {
          runtimeState.isAdmin = isAdmin;
        }
      }

      /**
       * Возвращает текущий статус прав администратора из памяти.
       *
       * @returns {boolean} true, если процесс запущен с правами администратора.
       */
      function getIsAdmin() {
        return isAdmin;
      }

      /**
       * Сохраняет путь к рабочей директории приложения (%AppData%\eveboost).
       *
       * @param {string} dirPath - Абсолютный путь к рабочей директории.
       */
      function setWorkDirPath(dirPath) {
        workDirPath = typeof dirPath === 'string' ? dirPath : '';
      }

      /**
       * Возвращает путь к рабочей директории приложения.
       *
       * @returns {string} Путь к рабочей директории.
       */
      function getWorkDirPath() {
        return workDirPath;
      }

      /**
       * Сохраняет актуальный снимок состояния appState в памяти.
       *
       * @param {Record<string, unknown> | null} nextState - Объект состояния.
       */
      function setRuntimeState(nextState) {
        runtimeState = nextState ? { ...nextState } : null;
      }

      /**
       * Возвращает копию текущего состояния из памяти.
       *
       * @returns {Record<string, unknown> | null} Объект состояния или null.
       */
      function getRuntimeState() {
        return runtimeState ? { ...runtimeState } : null;
      }

      /***/
    },

    /***/ './src/electron/appPaths.js' (
    /*!**********************************!*\
  !*** ./src/electron/appPaths.js ***!
  \**********************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ getUserDataDir: () => /* binding */ getUserDataDir,
        /* harmony export */
      });
      /* harmony import */ var electron__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! electron */ 'electron');
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/electron/appPaths.js

      /**
       * Возвращает путь к рабочей директории пользователя (%AppData%\eveboost).
       *
       * @returns {{ ok: true, data: string } | { ok: false, error: string }} Результат получения пути.
       */
      function getUserDataDir() {
        try {
          const userDataPath =
            electron__WEBPACK_IMPORTED_MODULE_0__.app.getPath('userData');
          if (
            !(0,
            _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__.isNonEmptyString)(
              userDataPath,
            )
          ) {
            return {
              ok: false,
              error: 'Electron вернул пустой путь директории userData',
            };
          }

          return { ok: true, data: userDataPath };
        } catch (error) {
          console.error(
            '[electron:appPaths] Ошибка получения userData:',
            error,
          );
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Ошибка получения пути userData',
          };
        }
      }

      /***/
    },

    /***/ './src/electron/ipc.js' (
    /*!*****************************!*\
  !*** ./src/electron/ipc.js ***!
  \*****************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ registerIpcHandlers: () =>
          /* binding */ registerIpcHandlers,
        /* harmony export */ setOnSettingsApplied: () =>
          /* binding */ setOnSettingsApplied,
        /* harmony export */
      });
      /* harmony import */ var electron__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! electron */ 'electron');
      /* harmony import */ var _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/common/constants/ipcConstants.js */ './src/common/constants/ipcConstants.js',
        );
      /* harmony import */ var _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/common/modules/appState.js */ './src/common/modules/appState.js',
        );
      /* harmony import */ var _backEnd_modules_userSettings_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(
          /*! @/backEnd/modules/userSettings.js */ './src/backEnd/modules/userSettings.js',
        );
      /* harmony import */ var _electron_window_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(
          /*! @/electron/window.js */ './src/electron/window.js',
        );
      // ./src/electron/ipc.js

      /** @type {((settings: Record<string, any>) => void | Promise<void>) | null} */
      let settingsAppliedHandler = null;

      /**
       * Регистрирует обработчик повторного применения настроек после сохранения из UI.
       *
       * @param {(settings: Record<string, any>) => void | Promise<void>} handler - Функция применения настроек.
       */
      function setOnSettingsApplied(handler) {
        settingsAppliedHandler = handler;
      }

      /**
       * Регистрирует IPC-обработчики главного процесса.
       */
      function registerIpcHandlers() {
        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.APP_QUIT,
          () => {
            electron__WEBPACK_IMPORTED_MODULE_0__.app.quit();
          },
        );

        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.APP_GET_ADMIN_STATUS,
          () => {
            try {
              return {
                ok: true,
                data: {
                  isAdmin: (0,
                  _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_2__.getIsAdmin)(),
                },
              };
            } catch (error) {
              console.error(
                '[ipc] Ошибка при получении статуса администратора:',
                error,
              );
              return { ok: false, error: error.message };
            }
          },
        );

        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.SETTINGS_GET,
          async () => {
            return await (0,
            _backEnd_modules_userSettings_js__WEBPACK_IMPORTED_MODULE_3__.loadCurrentSettings)();
          },
        );

        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.SETTINGS_SAVE,
          async (_event, rawSettings) => {
            const result = await (0,
            _backEnd_modules_userSettings_js__WEBPACK_IMPORTED_MODULE_3__.saveUserSettings)(
              rawSettings,
            );
            if (result.ok) {
              const isFirstRunWindow = (0,
              _electron_window_js__WEBPACK_IMPORTED_MODULE_4__.resolvePendingSettings)(
                result.data,
              );
              if (!isFirstRunWindow && settingsAppliedHandler) {
                await settingsAppliedHandler(result.data);
              }
            }
            return result;
          },
        );

        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.SETTINGS_SELECT_EVE_PATH,
          async () => {
            try {
              const result =
                await electron__WEBPACK_IMPORTED_MODULE_0__.dialog.showOpenDialog(
                  {
                    title: 'Выберите папку или лаунчер EVE Online',
                    properties: ['openFile', 'openDirectory'],
                    filters: [
                      { name: 'Исполняемые файлы', extensions: ['exe'] },
                    ],
                  },
                );
              if (result.canceled || result.filePaths.length === 0) {
                return { ok: true, data: null };
              }
              return { ok: true, data: result.filePaths[0] };
            } catch (error) {
              console.error('[ipc] Ошибка выбора пути к EVE Online:', error);
              return { ok: false, error: error.message };
            }
          },
        );
      }

      /***/
    },

    /***/ './src/electron/modules/trayBuilder.js' (
    /*!*********************************************!*\
  !*** ./src/electron/modules/trayBuilder.js ***!
  \*********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ buildTrayContextMenu: () =>
          /* binding */ buildTrayContextMenu,
        /* harmony export */ buildTrayIcon: () => /* binding */ buildTrayIcon,
        /* harmony export */
      });
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:path */ 'node:path');
      /* harmony import */ var electron__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(/*! electron */ 'electron');
      /* harmony import */ var _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/common/constants/appConstants.js */ './src/common/constants/appConstants.js',
        );
      /* harmony import */ var _assets_icon_ico__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(/*! @/assets/icon.ico */ './src/assets/icon.ico');
      // ./src/electron/modules/trayBuilder.js

      /**
       * Создает объект иконки для системного трея.
       * Работает как в dev-режиме (.webpack/main), так и внутри app.asar.
       * @returns {import('electron').NativeImage}
       */
      function buildTrayIcon() {
        const cleanAssetName = node_path__WEBPACK_IMPORTED_MODULE_0__.basename(
          _assets_icon_ico__WEBPACK_IMPORTED_MODULE_3__,
        );
        const iconPath = node_path__WEBPACK_IMPORTED_MODULE_0__.join(
          electron__WEBPACK_IMPORTED_MODULE_1__.app.getAppPath(),
          '.webpack',
          'main',
          cleanAssetName,
        );
        return electron__WEBPACK_IMPORTED_MODULE_1__.nativeImage.createFromPath(
          iconPath,
        );
      }

      /**
       * Формирует контекстное меню для правого клика по трею.
       * @param {{ onQuit: () => void }} handlers
       * @returns {Menu}
       */
      function buildTrayContextMenu({ onQuit }) {
        return electron__WEBPACK_IMPORTED_MODULE_1__.Menu.buildFromTemplate([
          {
            label:
              _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_2__
                .TRAY_LABELS.QUIT_APP,
            click: onQuit,
          },
        ]);
      }

      /***/
    },

    /***/ './src/electron/modules/windowFactory.js' (
    /*!***********************************************!*\
  !*** ./src/electron/modules/windowFactory.js ***!
  \***********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ createMainWindow: () =>
          /* binding */ createMainWindow,
        /* harmony export */
      });
      /* harmony import */ var electron__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! electron */ 'electron');
      /* harmony import */ var _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/common/constants/appConstants.js */ './src/common/constants/appConstants.js',
        );
      // ./src/electron/modules/windowFactory.js

      /**
       * Создает и настраивает экземпляр главного окна приложения.
       * @returns {BrowserWindow}
       */
      function createMainWindow() {
        const win = new electron__WEBPACK_IMPORTED_MODULE_0__.BrowserWindow({
          width:
            _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_1__
              .WINDOW_CONFIG.WIDTH,
          height:
            _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_1__
              .WINDOW_CONFIG.HEIGHT,
          show: _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .WINDOW_CONFIG.SHOW_ON_CREATE,
          autoHideMenuBar: true,
          webPreferences: {
            preload:
              'C:\\REPO\\EVEboost\\.webpack\\renderer\\main_window\\preload.cjs',
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: electron__WEBPACK_IMPORTED_MODULE_0__.app.isPackaged,
          },
        });

        win.loadURL('http://localhost:3000/main_window/index.html');
        return win;
      }

      /***/
    },

    /***/ './src/electron/notification.js' (
    /*!**************************************!*\
  !*** ./src/electron/notification.js ***!
  \**************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ showSystemNotification: () =>
          /* binding */ showSystemNotification,
        /* harmony export */
      });
      /* harmony import */ var electron__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! electron */ 'electron');
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/electron/notification.js

      /**
       * Показывает системное уведомление средствами Electron.
       *
       * @param {string} title - Заголовок уведомления.
       * @param {string} body - Текст уведомления.
       * @returns {boolean} true, если уведомление успешно отправлено; иначе false.
       */
      function showSystemNotification(title, body) {
        try {
          if (
            !(0,
            _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__.isNonEmptyString)(
              title,
            ) ||
            !(0,
            _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__.isNonEmptyString)(
              body,
            )
          ) {
            return false;
          }

          if (
            !electron__WEBPACK_IMPORTED_MODULE_0__.Notification.isSupported()
          ) {
            return false;
          }

          const notification =
            new electron__WEBPACK_IMPORTED_MODULE_0__.Notification({
              title,
              body,
            });
          notification.show();
          return true;
        } catch (error) {
          console.error(
            '[notification] Ошибка при показе системного уведомления:',
            error,
          );
          return false;
        }
      }

      /***/
    },

    /***/ './src/electron/singleInstance.js' (
    /*!****************************************!*\
  !*** ./src/electron/singleInstance.js ***!
  \****************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ acquireSingleInstanceLock: () =>
          /* binding */ acquireSingleInstanceLock,
        /* harmony export */
      });
      /* harmony import */ var electron__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! electron */ 'electron');
      // ./src/electron/singleInstance.js

      /**
       * Запрашивает блокировку единственного экземпляра приложения
       * и регистрирует обработчик повторного запуска.
       *
       * @param {() => void} [onSecondInstance] Коллбэк, вызываемый в основном процессе при попытке открыть дубль.
       * @returns {boolean} true, если текущий процесс основной; false, если это дубль или произошла ошибка.
       */
      function acquireSingleInstanceLock(onSecondInstance) {
        try {
          const gotTheLock =
            electron__WEBPACK_IMPORTED_MODULE_0__.app.requestSingleInstanceLock();

          if (!gotTheLock) {
            return false;
          }

          if (typeof onSecondInstance === 'function') {
            electron__WEBPACK_IMPORTED_MODULE_0__.app.on(
              'second-instance',
              () => {
                try {
                  onSecondInstance();
                } catch (callbackError) {
                  console.error(
                    '[singleInstance] Ошибка в обработчике second-instance:',
                    callbackError,
                  );
                }
              },
            );
          }

          return true;
        } catch (error) {
          console.error(
            '[singleInstance] Ошибка при запросе блокировки экземпляра:',
            error,
          );
          return false;
        }
      }

      /***/
    },

    /***/ './src/electron/tray.js' (
    /*!******************************!*\
  !*** ./src/electron/tray.js ***!
  \******************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ destroyTray: () => /* binding */ destroyTray,
        /* harmony export */ initTray: () => /* binding */ initTray,
        /* harmony export */
      });
      /* harmony import */ var electron__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! electron */ 'electron');
      /* harmony import */ var _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/common/constants/appConstants.js */ './src/common/constants/appConstants.js',
        );
      /* harmony import */ var _electron_modules_trayBuilder_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/electron/modules/trayBuilder.js */ './src/electron/modules/trayBuilder.js',
        );
      /* harmony import */ var _electron_window_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(
          /*! @/electron/window.js */ './src/electron/window.js',
        );
      // ./src/electron/tray.js

      /** @type {Tray | null} */
      let trayInstance = null;

      /**
       * Инициализирует иконку в системном трее и вешает обработчики кликов.
       */
      function initTray() {
        try {
          if (trayInstance) return;

          const icon = (0,
          _electron_modules_trayBuilder_js__WEBPACK_IMPORTED_MODULE_2__.buildTrayIcon)();
          trayInstance = new electron__WEBPACK_IMPORTED_MODULE_0__.Tray(icon);
          trayInstance.setToolTip(
            _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_1__
              .APP_CONFIG.TRAY_TOOLTIP,
          );

          const contextMenu = (0,
          _electron_modules_trayBuilder_js__WEBPACK_IMPORTED_MODULE_2__.buildTrayContextMenu)(
            {
              onQuit: () => electron__WEBPACK_IMPORTED_MODULE_0__.app.quit(),
            },
          );

          trayInstance.setContextMenu(contextMenu);

          // Левый клик по иконке трея открывает или закрывает окно
          trayInstance.on('click', () => {
            (0,
            _electron_window_js__WEBPACK_IMPORTED_MODULE_3__.toggleMainWindow)();
          });
        } catch (error) {
          console.error('[Tray] Ошибка инициализации трея:', error);
        }
      }

      /**
       * Уничтожает иконку трея при завершении работы приложения.
       */
      function destroyTray() {
        if (trayInstance && !trayInstance.isDestroyed()) {
          trayInstance.destroy();
          trayInstance = null;
        }
      }

      /***/
    },

    /***/ './src/electron/window.js' (
    /*!********************************!*\
  !*** ./src/electron/window.js ***!
  \********************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ openMainWindow: () => /* binding */ openMainWindow,
        /* harmony export */ openSettingsAndWait: () =>
          /* binding */ openSettingsAndWait,
        /* harmony export */ resolvePendingSettings: () =>
          /* binding */ resolvePendingSettings,
        /* harmony export */ toggleMainWindow: () =>
          /* binding */ toggleMainWindow,
        /* harmony export */
      });
      /* harmony import */ var _electron_modules_windowFactory_js__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(
          /*! @/electron/modules/windowFactory.js */ './src/electron/modules/windowFactory.js',
        );
      // ./src/electron/window.js

      /** @type {import('electron').BrowserWindow | null} */
      let mainWindow = null;

      /** @type {((settings: Record<string, any> | null) => void) | null} */
      let pendingSettingsResolver = null;

      /**
       * Завершает ожидание настройки при первом запуске и закрывает окно.
       *
       * @param {Record<string, any> | null} savedSettings - Сохранённые настройки или null при отмене.
       * @returns {boolean} true, если это было окно первого запуска; иначе false.
       */
      function resolvePendingSettings(savedSettings) {
        if (!pendingSettingsResolver) {
          return false;
        }

        const resolve = pendingSettingsResolver;
        pendingSettingsResolver = null;
        resolve(savedSettings);

        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.close();
        }

        return true;
      }

      /**
       * Открывает окно настроек и статусов или фокусирует уже существующее.
       * При закрытии окно полностью уничтожается из памяти.
       */
      function openMainWindow() {
        try {
          if (mainWindow && !mainWindow.isDestroyed()) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
            return;
          }

          mainWindow = (0,
          _electron_modules_windowFactory_js__WEBPACK_IMPORTED_MODULE_0__.createMainWindow)();

          mainWindow.once('ready-to-show', () => {
            mainWindow?.show();
          });

          mainWindow.on('closed', () => {
            mainWindow = null;
            if (pendingSettingsResolver) {
              const resolve = pendingSettingsResolver;
              pendingSettingsResolver = null;
              resolve(null);
            }
          });
        } catch (error) {
          console.error('[Window] Ошибка при открытии окна:', error);
        }
      }

      /**
       * Переключает видимость окна: открывает, если закрыто, или закрывает (уничтожает), если открыто.
       */
      function toggleMainWindow() {
        try {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.close();
            return;
          }

          openMainWindow();
        } catch (error) {
          console.error('[Window] Ошибка при переключении окна:', error);
        }
      }

      /**
       * Открывает окно настроек при первом запуске и ожидает его сохранения или закрытия.
       *
       * @returns {Promise<Record<string, any> | null>} Сохранённые настройки или null, если окно закрыто крестиком.
       */
      function openSettingsAndWait() {
        return new Promise((resolve) => {
          pendingSettingsResolver = resolve;
          openMainWindow();
        });
      }

      /***/
    },

    /***/ './src/prepare.js' (
    /*!************************!*\
  !*** ./src/prepare.js ***!
  \************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ runPrepareScenario: () =>
          /* binding */ runPrepareScenario,
        /* harmony export */
      });
      /* harmony import */ var _backEnd_modules_workspaceState_js__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(
          /*! @/backEnd/modules/workspaceState.js */ './src/backEnd/modules/workspaceState.js',
        );
      /* harmony import */ var _backEnd_modules_userSettings_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/backEnd/modules/userSettings.js */ './src/backEnd/modules/userSettings.js',
        );
      /* harmony import */ var _electron_ipc_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(/*! @/electron/ipc.js */ './src/electron/ipc.js');
      // ./src/prepare.js

      /**
       * Применяет конфигурацию настроек ко всем модулям программы.
       *
       * @param {Record<string, any>} settings - Валидный объект настроек.
       */
      async function applyUserSettings(settings) {
        // Здесь передаём settings в модули (preload, location, cpu, logging и т.д.)
        console.info(
          '[prepare] Применены настройки пользователя:',
          settings.system,
        );
      }

      /**
       * Запускает сценарий подготовки и фоновой работы приложения
       * после инициализации базовых модулей Electron в main.js.
       *
       * @returns {Promise<boolean>} true при успешном выполнении сценария, false при ошибке.
       */
      async function runPrepareScenario() {
        try {
          // 1. Определение рабочей папки (%AppData%\eveboost) и инициализация appState.json
          const workspaceResult = await (0,
          _backEnd_modules_workspaceState_js__WEBPACK_IMPORTED_MODULE_0__.initWorkspaceState)();
          if (!workspaceResult.ok) {
            console.error(
              '[prepare] Сбой инициализации рабочей директории:',
              workspaceResult.error,
            );
            return false;
          }

          // 2. Проверка 1-го запуска и загрузка/создание settings.json
          const settingsResult = await (0,
          _backEnd_modules_userSettings_js__WEBPACK_IMPORTED_MODULE_1__.initUserSettings)();
          if (!settingsResult.ok) {
            console.error(
              '[prepare] Сбой инициализации настроек пользователя:',
              settingsResult.error,
            );
            return false;
          }

          // 3. Применение настроек и подписка на их обновление из окна настроек
          await applyUserSettings(settingsResult.data);
          (0,
          _electron_ipc_js__WEBPACK_IMPORTED_MODULE_2__.setOnSettingsApplied)(
            applyUserSettings,
          );

          return true;
        } catch (error) {
          console.error(
            '[prepare] Ошибка при выполнении сценария запуска:',
            error,
          );
          return false;
        }
      }

      /***/
    },

    /******/
  };
  /************************************************************************/
  /******/ // The module cache
  /******/ const __webpack_module_cache__ = {};
  /******/
  /******/ // The require function
  /******/ function __webpack_require__(moduleId) {
    /******/ // Check if module is in cache
    /******/ const cachedModule = __webpack_module_cache__[moduleId];
    /******/ if (cachedModule !== undefined) {
      /******/ return cachedModule.exports;
      /******/
    }
    /******/ // Create a new module (and put it into the cache)
    /******/ const module = (__webpack_module_cache__[moduleId] = {
      /******/ // no module.id needed
      /******/ // no module.loaded needed
      /******/ exports: {},
      /******/
    });
    /******/
    /******/ // Execute the module function
    /******/ if (!(moduleId in __webpack_modules__)) {
      /******/ delete __webpack_module_cache__[moduleId];
      /******/ const e = new Error("Cannot find module '" + moduleId + "'");
      /******/ e.code = 'MODULE_NOT_FOUND';
      /******/ throw e;
      /******/
    }
    /******/ __webpack_modules__[moduleId](
      module,
      module.exports,
      __webpack_require__,
    );
    /******/
    /******/ // Return the exports of the module
    /******/ return module.exports;
    /******/
  }
  /******/
  /************************************************************************/
  /******/ /* webpack/runtime/define property getters */
  /******/ // define getter/value functions for harmony exports
  /******/ __webpack_require__.d = (exports, definition) => {
    /******/ for (var key in definition) {
      /******/ if (
        __webpack_require__.o(definition, key) &&
        !__webpack_require__.o(exports, key)
      ) {
        /******/ Object.defineProperty(exports, key, {
          enumerable: true,
          get: definition[key],
        });
        /******/
      }
      /******/
    }
    /******/
  };
  /******/
  /******/ /* webpack/runtime/hasOwnProperty shorthand */
  /******/ __webpack_require__.o = (obj, prop) =>
    Object.prototype.hasOwnProperty.call(obj, prop);
  /******/
  /******/ /* webpack/runtime/make namespace object */
  /******/ // define __esModule on exports
  /******/ __webpack_require__.r = (exports) => {
    /******/ Object.defineProperties(exports, {
      [Symbol.toStringTag]: { value: 'Module' },
      __esModule: { value: true },
    });
    /******/
  };
  /******/
  /******/ /* webpack/runtime/publicPath */
  /******/ __webpack_require__.p = '';
  /******/
  /******/ /* webpack/runtime/compat */
  /******/
  /******/ if (typeof __webpack_require__ !== 'undefined')
    __webpack_require__.ab = __dirname + '/native_modules/';
  /******/
  /************************************************************************/
  let __webpack_exports__ = {};
  // This entry needs to be wrapped in an IIFE because it needs to be in strict mode.
  (() => {
    'use strict';
    /*!*********************!*\
  !*** ./src/main.js ***!
  \*********************/
    __webpack_require__.r(__webpack_exports__);
    /* harmony import */ var electron__WEBPACK_IMPORTED_MODULE_0__ =
      __webpack_require__(/*! electron */ 'electron');
    /* harmony import */ var electron_squirrel_startup__WEBPACK_IMPORTED_MODULE_1__ =
      __webpack_require__(
        /*! electron-squirrel-startup */ './node_modules/electron-squirrel-startup/index.js',
      );
    /* harmony import */ var _backEnd_adminState_js__WEBPACK_IMPORTED_MODULE_2__ =
      __webpack_require__(
        /*! @/backEnd/adminState.js */ './src/backEnd/adminState.js',
      );
    /* harmony import */ var _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_3__ =
      __webpack_require__(
        /*! @/common/modules/appState.js */ './src/common/modules/appState.js',
      );
    /* harmony import */ var _electron_singleInstance_js__WEBPACK_IMPORTED_MODULE_4__ =
      __webpack_require__(
        /*! @/electron/singleInstance.js */ './src/electron/singleInstance.js',
      );
    /* harmony import */ var _electron_ipc_js__WEBPACK_IMPORTED_MODULE_5__ =
      __webpack_require__(/*! @/electron/ipc.js */ './src/electron/ipc.js');
    /* harmony import */ var _electron_tray_js__WEBPACK_IMPORTED_MODULE_6__ =
      __webpack_require__(/*! @/electron/tray.js */ './src/electron/tray.js');
    /* harmony import */ var _electron_window_js__WEBPACK_IMPORTED_MODULE_7__ =
      __webpack_require__(
        /*! @/electron/window.js */ './src/electron/window.js',
      );
    /* harmony import */ var _electron_notification_js__WEBPACK_IMPORTED_MODULE_8__ =
      __webpack_require__(
        /*! @/electron/notification.js */ './src/electron/notification.js',
      );
    /* harmony import */ var _common_constants_adminConstants_js__WEBPACK_IMPORTED_MODULE_9__ =
      __webpack_require__(
        /*! @/common/constants/adminConstants.js */ './src/common/constants/adminConstants.js',
      );
    /* harmony import */ var _prepare_js__WEBPACK_IMPORTED_MODULE_10__ =
      __webpack_require__(/*! @/prepare.js */ './src/prepare.js');
    /* harmony import */ var _backEnd_modules_workspaceState_js__WEBPACK_IMPORTED_MODULE_11__ =
      __webpack_require__(
        /*! @/backEnd/modules/workspaceState.js */ './src/backEnd/modules/workspaceState.js',
      );
    // ./src/main.js

    let isQuittingCleanupDone = false;

    /**
     * Инициализирует и запускает приложение после проверки прав и блокировки дублей.
     */
    async function bootstrap() {
      // Завершаем процесс при установке/удалении через Squirrel (Windows)
      if (electron_squirrel_startup__WEBPACK_IMPORTED_MODULE_1__) {
        electron__WEBPACK_IMPORTED_MODULE_0__.app.quit();
        return;
      }

      // 1. Ранняя проверка прав администратора (до SingleInstanceLock и инициализации Chromium)
      const adminStartup = await (0,
      _backEnd_adminState_js__WEBPACK_IMPORTED_MODULE_2__.resolveAdminStartup)();
      if (adminStartup.data.shouldQuit) {
        electron__WEBPACK_IMPORTED_MODULE_0__.app.quit();
        return;
      }

      // 2. Защита от повторного запуска
      const isPrimaryInstance = (0,
      _electron_singleInstance_js__WEBPACK_IMPORTED_MODULE_4__.acquireSingleInstanceLock)(
        () => {
          (0,
          _electron_window_js__WEBPACK_IMPORTED_MODULE_7__.openMainWindow)();
        },
      );

      if (!isPrimaryInstance) {
        electron__WEBPACK_IMPORTED_MODULE_0__.app.quit();
        return;
      }

      // 3. Основной процесс: поднимаем инфраструктуру Electron и запускаем сценарий prepare.js
      await electron__WEBPACK_IMPORTED_MODULE_0__.app.whenReady();

      (0, _electron_ipc_js__WEBPACK_IMPORTED_MODULE_5__.registerIpcHandlers)();
      (0, _electron_tray_js__WEBPACK_IMPORTED_MODULE_6__.initTray)();

      if (
        !(0,
        _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_3__.getIsAdmin)()
      ) {
        (0,
        _electron_notification_js__WEBPACK_IMPORTED_MODULE_8__.showSystemNotification)(
          _common_constants_adminConstants_js__WEBPACK_IMPORTED_MODULE_9__
            .LIMITED_MODE_NOTICE.TITLE,
          _common_constants_adminConstants_js__WEBPACK_IMPORTED_MODULE_9__
            .LIMITED_MODE_NOTICE.BODY,
        );
      }

      await (0, _prepare_js__WEBPACK_IMPORTED_MODULE_10__.runPrepareScenario)();

      // Не завершаем программу при закрытии index.html — оставляем работать в трее
      electron__WEBPACK_IMPORTED_MODULE_0__.app.on(
        'window-all-closed',
        (event) => {
          event.preventDefault();
        },
      );

      electron__WEBPACK_IMPORTED_MODULE_0__.app.on('before-quit', () => {
        (0, _electron_tray_js__WEBPACK_IMPORTED_MODULE_6__.destroyTray)();
      });

      // Гарантированная очистка временных файлов (appState.json, pidsList.json) перед завершением процесса
      electron__WEBPACK_IMPORTED_MODULE_0__.app.on('will-quit', (event) => {
        if (isQuittingCleanupDone) {
          return;
        }

        event.preventDefault();
        (0,
        _backEnd_modules_workspaceState_js__WEBPACK_IMPORTED_MODULE_11__.cleanupWorkspaceState)().finally(
          () => {
            isQuittingCleanupDone = true;
            electron__WEBPACK_IMPORTED_MODULE_0__.app.quit();
          },
        );
      });
    }

    bootstrap();
  })();

  module.exports = __webpack_exports__;
  /******/
})();
//# sourceMappingURL=index.cjs.map
