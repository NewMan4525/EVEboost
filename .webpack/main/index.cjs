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

    /***/ './node_modules/pend/index.js' (
    /*!************************************!*\
  !*** ./node_modules/pend/index.js ***!
  \************************************/
      module,
    ) {
      module.exports = Pend;

      function Pend() {
        this.pending = 0;
        this.max = Infinity;
        this.listeners = [];
        this.waiting = [];
        this.error = null;
      }

      Pend.prototype.go = function (fn) {
        if (this.pending < this.max) {
          pendGo(this, fn);
        } else {
          this.waiting.push(fn);
        }
      };

      Pend.prototype.wait = function (cb) {
        if (this.pending === 0) {
          cb(this.error);
        } else {
          this.listeners.push(cb);
        }
      };

      Pend.prototype.hold = function () {
        return pendHold(this);
      };

      function pendHold(self) {
        self.pending += 1;
        var called = false;
        return onCb;
        function onCb(err) {
          if (called) throw new Error('callback called twice');
          called = true;
          self.error = self.error || err;
          self.pending -= 1;
          if (self.waiting.length > 0 && self.pending < self.max) {
            pendGo(self, self.waiting.shift());
          } else if (self.pending === 0) {
            var listeners = self.listeners;
            self.listeners = [];
            listeners.forEach(cbListener);
          }
        }
        function cbListener(listener) {
          listener(self.error);
        }
      }

      function pendGo(self, fn) {
        fn(pendHold(self));
      }

      /***/
    },

    /***/ './node_modules/yauzl/crc32.js' (
    /*!*************************************!*\
  !*** ./node_modules/yauzl/crc32.js ***!
  \*************************************/
      module,
    ) {
      // Adapted from https://github.com/brianloveswords/buffer-crc32/blob/v0.2.13/index.js
      const CRC_TABLE = new Int32Array([
        0x00000000, 0x77073096, 0xee0e612c, 0x990951ba, 0x076dc419, 0x706af48f,
        0xe963a535, 0x9e6495a3, 0x0edb8832, 0x79dcb8a4, 0xe0d5e91e, 0x97d2d988,
        0x09b64c2b, 0x7eb17cbd, 0xe7b82d07, 0x90bf1d91, 0x1db71064, 0x6ab020f2,
        0xf3b97148, 0x84be41de, 0x1adad47d, 0x6ddde4eb, 0xf4d4b551, 0x83d385c7,
        0x136c9856, 0x646ba8c0, 0xfd62f97a, 0x8a65c9ec, 0x14015c4f, 0x63066cd9,
        0xfa0f3d63, 0x8d080df5, 0x3b6e20c8, 0x4c69105e, 0xd56041e4, 0xa2677172,
        0x3c03e4d1, 0x4b04d447, 0xd20d85fd, 0xa50ab56b, 0x35b5a8fa, 0x42b2986c,
        0xdbbbc9d6, 0xacbcf940, 0x32d86ce3, 0x45df5c75, 0xdcd60dcf, 0xabd13d59,
        0x26d930ac, 0x51de003a, 0xc8d75180, 0xbfd06116, 0x21b4f4b5, 0x56b3c423,
        0xcfba9599, 0xb8bda50f, 0x2802b89e, 0x5f058808, 0xc60cd9b2, 0xb10be924,
        0x2f6f7c87, 0x58684c11, 0xc1611dab, 0xb6662d3d, 0x76dc4190, 0x01db7106,
        0x98d220bc, 0xefd5102a, 0x71b18589, 0x06b6b51f, 0x9fbfe4a5, 0xe8b8d433,
        0x7807c9a2, 0x0f00f934, 0x9609a88e, 0xe10e9818, 0x7f6a0dbb, 0x086d3d2d,
        0x91646c97, 0xe6635c01, 0x6b6b51f4, 0x1c6c6162, 0x856530d8, 0xf262004e,
        0x6c0695ed, 0x1b01a57b, 0x8208f4c1, 0xf50fc457, 0x65b0d9c6, 0x12b7e950,
        0x8bbeb8ea, 0xfcb9887c, 0x62dd1ddf, 0x15da2d49, 0x8cd37cf3, 0xfbd44c65,
        0x4db26158, 0x3ab551ce, 0xa3bc0074, 0xd4bb30e2, 0x4adfa541, 0x3dd895d7,
        0xa4d1c46d, 0xd3d6f4fb, 0x4369e96a, 0x346ed9fc, 0xad678846, 0xda60b8d0,
        0x44042d73, 0x33031de5, 0xaa0a4c5f, 0xdd0d7cc9, 0x5005713c, 0x270241aa,
        0xbe0b1010, 0xc90c2086, 0x5768b525, 0x206f85b3, 0xb966d409, 0xce61e49f,
        0x5edef90e, 0x29d9c998, 0xb0d09822, 0xc7d7a8b4, 0x59b33d17, 0x2eb40d81,
        0xb7bd5c3b, 0xc0ba6cad, 0xedb88320, 0x9abfb3b6, 0x03b6e20c, 0x74b1d29a,
        0xead54739, 0x9dd277af, 0x04db2615, 0x73dc1683, 0xe3630b12, 0x94643b84,
        0x0d6d6a3e, 0x7a6a5aa8, 0xe40ecf0b, 0x9309ff9d, 0x0a00ae27, 0x7d079eb1,
        0xf00f9344, 0x8708a3d2, 0x1e01f268, 0x6906c2fe, 0xf762575d, 0x806567cb,
        0x196c3671, 0x6e6b06e7, 0xfed41b76, 0x89d32be0, 0x10da7a5a, 0x67dd4acc,
        0xf9b9df6f, 0x8ebeeff9, 0x17b7be43, 0x60b08ed5, 0xd6d6a3e8, 0xa1d1937e,
        0x38d8c2c4, 0x4fdff252, 0xd1bb67f1, 0xa6bc5767, 0x3fb506dd, 0x48b2364b,
        0xd80d2bda, 0xaf0a1b4c, 0x36034af6, 0x41047a60, 0xdf60efc3, 0xa867df55,
        0x316e8eef, 0x4669be79, 0xcb61b38c, 0xbc66831a, 0x256fd2a0, 0x5268e236,
        0xcc0c7795, 0xbb0b4703, 0x220216b9, 0x5505262f, 0xc5ba3bbe, 0xb2bd0b28,
        0x2bb45a92, 0x5cb36a04, 0xc2d7ffa7, 0xb5d0cf31, 0x2cd99e8b, 0x5bdeae1d,
        0x9b64c2b0, 0xec63f226, 0x756aa39c, 0x026d930a, 0x9c0906a9, 0xeb0e363f,
        0x72076785, 0x05005713, 0x95bf4a82, 0xe2b87a14, 0x7bb12bae, 0x0cb61b38,
        0x92d28e9b, 0xe5d5be0d, 0x7cdcefb7, 0x0bdbdf21, 0x86d3d2d4, 0xf1d4e242,
        0x68ddb3f8, 0x1fda836e, 0x81be16cd, 0xf6b9265b, 0x6fb077e1, 0x18b74777,
        0x88085ae6, 0xff0f6a70, 0x66063bca, 0x11010b5c, 0x8f659eff, 0xf862ae69,
        0x616bffd3, 0x166ccf45, 0xa00ae278, 0xd70dd2ee, 0x4e048354, 0x3903b3c2,
        0xa7672661, 0xd06016f7, 0x4969474d, 0x3e6e77db, 0xaed16a4a, 0xd9d65adc,
        0x40df0b66, 0x37d83bf0, 0xa9bcae53, 0xdebb9ec5, 0x47b2cf7f, 0x30b5ffe9,
        0xbdbdf21c, 0xcabac28a, 0x53b39330, 0x24b4a3a6, 0xbad03605, 0xcdd70693,
        0x54de5729, 0x23d967bf, 0xb3667a2e, 0xc4614ab8, 0x5d681b02, 0x2a6f2b94,
        0xb40bbe37, 0xc30c8ea1, 0x5a05df1b, 0x2d02ef8d,
      ]);

      function crc32(buf) {
        let crc = -1;
        for (let x of buf) {
          crc = CRC_TABLE[(crc ^ x) & 0xff] ^ (crc >>> 8);
        }
        return (crc ^ -1) >>> 0;
      }

      module.exports = crc32;

      /***/
    },

    /***/ './node_modules/yauzl/fd-slicer.js' (
    /*!*****************************************!*\
  !*** ./node_modules/yauzl/fd-slicer.js ***!
  \*****************************************/
      __unused_webpack_module,
      exports,
      __webpack_require__,
    ) {
      // This was adapted from https://github.com/andrewrk/node-fd-slicer by Andrew Kelley under the MIT License.
      var fs = __webpack_require__(/*! fs */ 'fs');
      var util = __webpack_require__(/*! util */ 'util');
      var stream = __webpack_require__(/*! stream */ 'stream');
      var Readable = stream.Readable;
      var PassThrough = stream.PassThrough;
      var Pend = __webpack_require__(
        /*! pend */ './node_modules/pend/index.js',
      );
      var EventEmitter = __webpack_require__(
        /*! events */ 'events',
      ).EventEmitter;

      exports.BufferSlicer = BufferSlicer;
      exports.FdSlicer = FdSlicer;

      util.inherits(FdSlicer, EventEmitter);
      function FdSlicer(fd) {
        EventEmitter.call(this);

        this.fd = fd;
        this.pend = new Pend();
        this.pend.max = 1;
        this.refCount = 0;
      }

      FdSlicer.prototype.read = function (
        buffer,
        offset,
        length,
        position,
        callback,
      ) {
        var self = this;
        self.pend.go(function (cb) {
          fs.read(
            self.fd,
            buffer,
            offset,
            length,
            position,
            function (err, bytesRead, buffer) {
              cb();
              callback(err, bytesRead, buffer);
            },
          );
        });
      };

      FdSlicer.prototype.createReadStream = function (options) {
        return new ReadStream(this, options);
      };

      FdSlicer.prototype.ref = function () {
        this.refCount += 1;
      };

      FdSlicer.prototype.unref = function () {
        var self = this;
        self.refCount -= 1;
        if (self.refCount < 0) throw new Error('invalid unref');
        if (self.refCount > 0) return;

        fs.close(self.fd, onCloseDone);

        function onCloseDone(err) {
          if (err) {
            self.emit('error', err);
          } else {
            self.emit('close');
          }
        }
      };

      util.inherits(ReadStream, Readable);
      function ReadStream(context, options) {
        options = options || {};
        Readable.call(this, options);

        this.context = context;
        this.context.ref();

        this.start = options.start || 0;
        this.endOffset = options.end;
        this.pos = this.start;
      }

      ReadStream.prototype._read = function (n) {
        var self = this;

        var toRead = Math.min(self._readableState.highWaterMark, n);
        if (self.endOffset != null) {
          toRead = Math.min(toRead, self.endOffset - self.pos);
        }
        if (toRead <= 0) {
          self.push(null);
          this._cleanup();
          return;
        }
        self.context.pend.go(function (cb) {
          var buffer = Buffer.allocUnsafe(toRead);
          fs.read(
            self.context.fd,
            buffer,
            0,
            toRead,
            self.pos,
            function (err, bytesRead) {
              if (err) {
                self.destroy(err);
              } else if (bytesRead === 0) {
                self.push(null);
                self._cleanup();
              } else {
                self.pos += bytesRead;
                self.push(buffer.slice(0, bytesRead));
              }
              cb();
            },
          );
        });
      };

      ReadStream.prototype._destroy = function (err, cb) {
        // Node 14+ calls this automatically at EOF.
        this._cleanup();
        cb(err);
      };

      ReadStream.prototype._cleanup = function () {
        if (this.context != null) {
          this.context.unref();
          this.context = null;
        }
      };

      util.inherits(BufferSlicer, EventEmitter);
      function BufferSlicer(buffer) {
        EventEmitter.call(this);

        this.refCount = 0;
        this.buffer = buffer;
      }

      BufferSlicer.prototype.read = function (
        buffer,
        offset,
        length,
        position,
        callback,
      ) {
        if (!(0 <= offset && offset <= buffer.length))
          throw new RangeError(
            'offset outside buffer: 0 <= ' + offset + ' <= ' + buffer.length,
          );
        if (position < 0)
          throw new RangeError('position is negative: ' + position);
        if (offset + length > buffer.length) {
          // The caller's buffer can't hold all the bytes they're trying to read.
          // Clamp the length instead of giving an error.
          // The callback will be informed of fewer than expected bytes written.
          length = buffer.length - offset;
        }
        if (position + length > this.buffer.length) {
          // Clamp any attempt to read past the end of the source buffer.
          length = this.buffer.length - position;
        }
        if (length <= 0) {
          // After any clamping, we're fully out of bounds or otherwise have nothing to do.
          // This isn't an error; it's just zero bytes written.
          setImmediate(function () {
            callback(null, 0);
          });
          return;
        }
        this.buffer.copy(buffer, offset, position, position + length);
        setImmediate(function () {
          callback(null, length);
        });
      };

      BufferSlicer.prototype.createReadStream = function (options) {
        options = options || {};
        var readStream = new PassThrough(options);
        readStream.start = options.start || 0;
        readStream.endOffset = options.end;
        // by the time this function returns, we'll be done.
        readStream.pos = readStream.endOffset || this.buffer.length;

        var entireSlice = this.buffer.slice(readStream.start, readStream.pos);
        // Cut the buffer into smaller slices for better memory usage when streaming into a zlib inflate stream.
        // See https://github.com/thejoshwolfe/yauzl/issues/87
        var maxChunkSize = 0x10000;
        var offset = 0;
        while (true) {
          var nextOffset = offset + maxChunkSize;
          if (nextOffset >= entireSlice.length) {
            // last chunk
            if (offset < entireSlice.length) {
              readStream.write(entireSlice.slice(offset, entireSlice.length));
            }
            break;
          }
          readStream.write(entireSlice.slice(offset, nextOffset));
          offset = nextOffset;
        }

        readStream.end();
        return readStream;
      };

      BufferSlicer.prototype.ref = function () {
        this.refCount += 1;
      };

      BufferSlicer.prototype.unref = function () {
        this.refCount -= 1;

        if (this.refCount < 0) {
          throw new Error('invalid unref');
        }
      };

      /***/
    },

    /***/ './node_modules/yauzl/index.js' (
    /*!*************************************!*\
  !*** ./node_modules/yauzl/index.js ***!
  \*************************************/
      __unused_webpack_module,
      exports,
      __webpack_require__,
    ) {
      var fs = __webpack_require__(/*! fs */ 'fs');
      var zlib = __webpack_require__(/*! zlib */ 'zlib');
      var fd_slicer = __webpack_require__(
        /*! ./fd-slicer */ './node_modules/yauzl/fd-slicer.js',
      );
      var util = __webpack_require__(/*! util */ 'util');
      var EventEmitter = __webpack_require__(
        /*! events */ 'events',
      ).EventEmitter;
      var Transform = __webpack_require__(/*! stream */ 'stream').Transform;
      var PassThrough = __webpack_require__(/*! stream */ 'stream').PassThrough;
      var Writable = __webpack_require__(/*! stream */ 'stream').Writable;

      // Node 20 added zlib.crc32.
      const crc32 =
        typeof zlib.crc32 === 'function'
          ? zlib.crc32
          : __webpack_require__(/*! ./crc32 */ './node_modules/yauzl/crc32.js');

      exports.open = open;
      exports.fromFd = fromFd;
      exports.fromBuffer = fromBuffer;
      exports.fromRandomAccessReader = fromRandomAccessReader;
      exports.openPromise = openPromise;
      exports.fromFdPromise = fromFdPromise;
      exports.fromBufferPromise = fromBufferPromise;
      exports.fromRandomAccessReaderPromise = fromRandomAccessReaderPromise;

      exports.dosDateTimeToDate = dosDateTimeToDate;
      exports.getFileNameLowLevel = getFileNameLowLevel;
      exports.validateFileName = validateFileName;
      exports.parseExtraFields = parseExtraFields;
      exports.ZipFile = ZipFile;
      exports.Entry = Entry;
      exports.LocalFileHeader = LocalFileHeader;
      exports.RandomAccessReader = RandomAccessReader;

      function openPromise(path, options) {
        return new Promise((resolve, reject) => {
          open(
            path,
            { ...options, lazyEntries: true },
            function (err, zipfile) {
              if (err) return reject(err);
              resolve(zipfile);
            },
          );
        });
      }
      function fromFdPromise(fd, options) {
        return new Promise((resolve, reject) => {
          fromFd(
            fd,
            { ...options, lazyEntries: true },
            function (err, zipfile) {
              if (err) return reject(err);
              resolve(zipfile);
            },
          );
        });
      }
      function fromBufferPromise(buffer, options) {
        return new Promise((resolve, reject) => {
          fromBuffer(
            buffer,
            { ...options, lazyEntries: true },
            function (err, zipfile) {
              if (err) return reject(err);
              resolve(zipfile);
            },
          );
        });
      }
      function fromRandomAccessReaderPromise(reader, totalSize, options) {
        return new Promise((resolve, reject) => {
          fromRandomAccessReader(
            reader,
            totalSize,
            { ...options, lazyEntries: true },
            function (err, zipfile) {
              if (err) return reject(err);
              resolve(zipfile);
            },
          );
        });
      }

      function open(path, options, callback) {
        if (typeof options === 'function') {
          callback = options;
          options = null;
        }
        if (options == null) options = {};
        if (options.autoClose == null) options.autoClose = true;
        if (options.lazyEntries == null) options.lazyEntries = false;
        if (options.decodeStrings == null) options.decodeStrings = true;
        if (options.validateEntrySizes == null)
          options.validateEntrySizes = true;
        if (options.strictFileNames == null) options.strictFileNames = false;
        if (callback == null) callback = defaultCallback;
        fs.open(path, 'r', function (err, fd) {
          if (err) return callback(err);
          fromFd(fd, options, function (err, zipfile) {
            if (err) fs.close(fd, defaultCallback);
            callback(err, zipfile);
          });
        });
      }

      function fromFd(fd, options, callback) {
        if (typeof options === 'function') {
          callback = options;
          options = null;
        }
        if (options == null) options = {};
        if (options.autoClose == null) options.autoClose = false;
        if (options.lazyEntries == null) options.lazyEntries = false;
        if (options.decodeStrings == null) options.decodeStrings = true;
        if (options.validateEntrySizes == null)
          options.validateEntrySizes = true;
        if (options.strictFileNames == null) options.strictFileNames = false;
        if (callback == null) callback = defaultCallback;
        fs.fstat(fd, function (err, stats) {
          if (err) return callback(err);
          var reader = new fd_slicer.FdSlicer(fd);
          fromRandomAccessReader(reader, stats.size, options, callback);
        });
      }

      function fromBuffer(buffer, options, callback) {
        if (typeof options === 'function') {
          callback = options;
          options = null;
        }
        if (options == null) options = {};
        options.autoClose = false;
        if (options.lazyEntries == null) options.lazyEntries = false;
        if (options.decodeStrings == null) options.decodeStrings = true;
        if (options.validateEntrySizes == null)
          options.validateEntrySizes = true;
        if (options.strictFileNames == null) options.strictFileNames = false;
        var reader = new fd_slicer.BufferSlicer(buffer);
        fromRandomAccessReader(reader, buffer.length, options, callback);
      }

      function fromRandomAccessReader(reader, totalSize, options, callback) {
        if (typeof options === 'function') {
          callback = options;
          options = null;
        }
        if (options == null) options = {};
        if (options.autoClose == null) options.autoClose = true;
        if (options.lazyEntries == null) options.lazyEntries = false;
        if (options.decodeStrings == null) options.decodeStrings = true;
        var decodeStrings = !!options.decodeStrings;
        if (options.validateEntrySizes == null)
          options.validateEntrySizes = true;
        if (options.strictFileNames == null) options.strictFileNames = false;
        if (callback == null) callback = defaultCallback;
        if (typeof totalSize !== 'number')
          throw new Error('expected totalSize parameter to be a number');
        if (totalSize > Number.MAX_SAFE_INTEGER) {
          throw new Error(
            "zip file too large. only file sizes up to 2^52 are supported due to JavaScript's Number type being an IEEE 754 double.",
          );
        }

        // the matching unref() call is in zipfile.close()
        reader.ref();

        // eocdr means End of Central Directory Record.
        // search backwards for the eocdr signature.
        // the last field of the eocdr is a variable-length comment.
        // the comment size is encoded in a 2-byte field in the eocdr, which we can't find without trudging backwards through the comment to find it.
        // as a consequence of this design decision, it's possible to have ambiguous zip file metadata if a coherent eocdr was in the comment.
        // we search backwards for a eocdr signature, and hope that whoever made the zip file was smart enough to forbid the eocdr signature in the comment.
        var eocdrWithoutCommentSize = 22;
        var zip64EocdlSize = 20; // Zip64 end of central directory locator
        var maxCommentSize = 0xffff; // 2-byte size
        var bufferSize = Math.min(
          zip64EocdlSize + eocdrWithoutCommentSize + maxCommentSize,
          totalSize,
        );
        var buffer = newBuffer(bufferSize);
        var bufferReadStart = totalSize - buffer.length;
        readAndAssertNoEof(
          reader,
          buffer,
          0,
          bufferSize,
          bufferReadStart,
          function (err) {
            if (err) return callback(err);
            for (var i = bufferSize - eocdrWithoutCommentSize; i >= 0; i -= 1) {
              if (buffer.readUInt32LE(i) !== 0x06054b50) continue;
              // found eocdr
              var eocdrBuffer = buffer.subarray(i);

              // 0 - End of central directory signature = 0x06054b50
              // 4 - Number of this disk
              var diskNumber = eocdrBuffer.readUInt16LE(4);
              // 6 - Disk where central directory starts
              // 8 - Number of central directory records on this disk
              // 10 - Total number of central directory records
              var entryCount = eocdrBuffer.readUInt16LE(10);
              // 12 - Size of central directory (bytes)
              // 16 - Offset of start of central directory, relative to start of archive
              var centralDirectoryOffset = eocdrBuffer.readUInt32LE(16);
              // 20 - Comment length
              var commentLength = eocdrBuffer.readUInt16LE(20);
              var expectedCommentLength =
                eocdrBuffer.length - eocdrWithoutCommentSize;
              if (commentLength !== expectedCommentLength) {
                return callback(
                  new Error(
                    'Invalid comment length. Expected: ' +
                      expectedCommentLength +
                      '. Found: ' +
                      commentLength +
                      '. Are there extra bytes at the end of the file? Or is the end of central dir signature `PK☺☻` in the comment?',
                  ),
                );
              }
              // 22 - Comment
              // the encoding is always cp437.
              var comment = decodeStrings
                ? decodeBuffer(eocdrBuffer.subarray(22), false)
                : eocdrBuffer.subarray(22);

              // Look for a Zip64 end of central directory locator
              if (
                i - zip64EocdlSize >= 0 &&
                buffer.readUInt32LE(i - zip64EocdlSize) === 0x07064b50
              ) {
                // ZIP64 format
                var zip64EocdlBuffer = buffer.subarray(
                  i - zip64EocdlSize,
                  i - zip64EocdlSize + zip64EocdlSize,
                );
                // 0 - zip64 end of central dir locator signature = 0x07064b50
                // 4 - number of the disk with the start of the zip64 end of central directory
                // 8 - relative offset of the zip64 end of central directory record
                var zip64EocdrOffset = readUInt64LE(zip64EocdlBuffer, 8);
                // 16 - total number of disks

                // ZIP64 end of central directory record
                var zip64EocdrBuffer = newBuffer(56);
                return readAndAssertNoEof(
                  reader,
                  zip64EocdrBuffer,
                  0,
                  zip64EocdrBuffer.length,
                  zip64EocdrOffset,
                  function (err) {
                    if (err) return callback(err);

                    // 0 - zip64 end of central dir signature                           4 bytes  (0x06064b50)
                    if (zip64EocdrBuffer.readUInt32LE(0) !== 0x06064b50) {
                      return callback(
                        new Error(
                          'invalid zip64 end of central directory record signature',
                        ),
                      );
                    }
                    // 4 - size of zip64 end of central directory record                8 bytes
                    // 12 - version made by                                             2 bytes
                    // 14 - version needed to extract                                   2 bytes
                    // 16 - number of this disk                                         4 bytes
                    diskNumber = zip64EocdrBuffer.readUInt32LE(16);
                    if (diskNumber !== 0) {
                      // Check this only after zip64 overrides. See #118.
                      return callback(
                        new Error(
                          'multi-disk zip files are not supported: found disk number: ' +
                            diskNumber,
                        ),
                      );
                    }
                    // 20 - number of the disk with the start of the central directory  4 bytes
                    // 24 - total number of entries in the central directory on this disk         8 bytes
                    // 32 - total number of entries in the central directory            8 bytes
                    entryCount = readUInt64LE(zip64EocdrBuffer, 32);
                    // 40 - size of the central directory                               8 bytes
                    // 48 - offset of start of central directory with respect to the starting disk number     8 bytes
                    centralDirectoryOffset = readUInt64LE(zip64EocdrBuffer, 48);
                    // 56 - zip64 extensible data sector                                (variable size)
                    return callback(
                      null,
                      new ZipFile(
                        reader,
                        centralDirectoryOffset,
                        totalSize,
                        entryCount,
                        comment,
                        options.autoClose,
                        options.lazyEntries,
                        decodeStrings,
                        options.validateEntrySizes,
                        options.strictFileNames,
                      ),
                    );
                  },
                );
              }

              // Not ZIP64 format
              if (diskNumber !== 0) {
                return callback(
                  new Error(
                    'multi-disk zip files are not supported: found disk number: ' +
                      diskNumber,
                  ),
                );
              }
              return callback(
                null,
                new ZipFile(
                  reader,
                  centralDirectoryOffset,
                  totalSize,
                  entryCount,
                  comment,
                  options.autoClose,
                  options.lazyEntries,
                  decodeStrings,
                  options.validateEntrySizes,
                  options.strictFileNames,
                ),
              );
            }

            // Not a zip file.
            callback(
              new Error(
                'End of central directory record signature not found. Either not a zip file, or file is truncated.',
              ),
            );
          },
        );
      }

      util.inherits(ZipFile, EventEmitter);
      function ZipFile(
        reader,
        centralDirectoryOffset,
        fileSize,
        entryCount,
        comment,
        autoClose,
        lazyEntries,
        decodeStrings,
        validateEntrySizes,
        strictFileNames,
      ) {
        var self = this;
        EventEmitter.call(self);
        self.reader = reader;
        // forward close events
        self.reader.on('error', function (err) {
          // error closing the fd
          emitError(self, err);
        });
        self.reader.once('close', function () {
          self.emit('close');
        });
        self.readEntryCursor = centralDirectoryOffset;
        self.fileSize = fileSize;
        self.entryCount = entryCount;
        self.comment = comment;
        self.entriesRead = 0;
        self.autoClose = !!autoClose;
        self.lazyEntries = !!lazyEntries;
        self.decodeStrings = !!decodeStrings;
        self.validateEntrySizes = !!validateEntrySizes;
        self.strictFileNames = !!strictFileNames;
        self.isOpen = true;
        self.emittedError = false;
        self.hasEachEntryBeenCalled = false;

        if (!self.lazyEntries) self._readEntry();
      }
      ZipFile.prototype.close = function () {
        if (!this.isOpen) return;
        this.isOpen = false;
        this.reader.unref();
      };

      function emitErrorAndAutoClose(self, err) {
        if (self.autoClose) self.close();
        emitError(self, err);
      }
      function emitError(self, err) {
        if (self.emittedError) return;
        self.emittedError = true;
        self.emit('error', err);
      }

      ZipFile.prototype.readEntry = function () {
        if (!this.lazyEntries)
          throw new Error('readEntry() called without lazyEntries:true');
        this._readEntry();
      };
      ZipFile.prototype._readEntry = function () {
        var self = this;
        if (self.entryCount === self.entriesRead) {
          // done with metadata
          setImmediate(function () {
            if (self.autoClose) self.close();
            if (self.emittedError) return;
            self.emit('end');
          });
          return;
        }
        if (self.emittedError) return;
        var buffer = newBuffer(46);
        readAndAssertNoEof(
          self.reader,
          buffer,
          0,
          buffer.length,
          self.readEntryCursor,
          function (err) {
            if (err) return emitErrorAndAutoClose(self, err);
            if (self.emittedError) return;
            var entry = new Entry();
            // 0 - Central directory file header signature
            var signature = buffer.readUInt32LE(0);
            if (signature !== 0x02014b50)
              return emitErrorAndAutoClose(
                self,
                new Error(
                  'invalid central directory file header signature: 0x' +
                    signature.toString(16),
                ),
              );
            // 4 - Version made by
            entry.versionMadeBy = buffer.readUInt16LE(4);
            // 6 - Version needed to extract (minimum)
            entry.versionNeededToExtract = buffer.readUInt16LE(6);
            // 8 - General purpose bit flag
            entry.generalPurposeBitFlag = buffer.readUInt16LE(8);
            // 10 - Compression method
            entry.compressionMethod = buffer.readUInt16LE(10);
            // 12 - File last modification time
            entry.lastModFileTime = buffer.readUInt16LE(12);
            // 14 - File last modification date
            entry.lastModFileDate = buffer.readUInt16LE(14);
            // 16 - CRC-32
            entry.crc32 = buffer.readUInt32LE(16);
            // 20 - Compressed size
            entry.compressedSize = buffer.readUInt32LE(20);
            // 24 - Uncompressed size
            entry.uncompressedSize = buffer.readUInt32LE(24);
            // 28 - File name length (n)
            entry.fileNameLength = buffer.readUInt16LE(28);
            // 30 - Extra field length (m)
            entry.extraFieldLength = buffer.readUInt16LE(30);
            // 32 - File comment length (k)
            entry.fileCommentLength = buffer.readUInt16LE(32);
            // 34 - Disk number where file starts
            // 36 - Internal file attributes
            entry.internalFileAttributes = buffer.readUInt16LE(36);
            // 38 - External file attributes
            entry.externalFileAttributes = buffer.readUInt32LE(38);
            // 42 - Relative offset of local file header
            entry.relativeOffsetOfLocalHeader = buffer.readUInt32LE(42);

            if (entry.generalPurposeBitFlag & 0x40)
              return emitErrorAndAutoClose(
                self,
                new Error('strong encryption is not supported'),
              );

            self.readEntryCursor += 46;

            buffer = newBuffer(
              entry.fileNameLength +
                entry.extraFieldLength +
                entry.fileCommentLength,
            );
            readAndAssertNoEof(
              self.reader,
              buffer,
              0,
              buffer.length,
              self.readEntryCursor,
              function (err) {
                if (err) return emitErrorAndAutoClose(self, err);
                if (self.emittedError) return;
                // 46 - File name
                entry.fileNameRaw = buffer.subarray(0, entry.fileNameLength);
                // 46+n - Extra field
                var fileCommentStart =
                  entry.fileNameLength + entry.extraFieldLength;
                entry.extraFieldRaw = buffer.subarray(
                  entry.fileNameLength,
                  fileCommentStart,
                );
                // 46+n+m - File comment
                entry.fileCommentRaw = buffer.subarray(
                  fileCommentStart,
                  fileCommentStart + entry.fileCommentLength,
                );

                // Parse the extra fields, which we need for processing other fields.
                try {
                  entry.extraFields = parseExtraFields(entry.extraFieldRaw);
                } catch (err) {
                  return emitErrorAndAutoClose(self, err);
                }

                // Interpret strings according to bit flags, extra fields, and options.
                if (self.decodeStrings) {
                  var isUtf8 = (entry.generalPurposeBitFlag & 0x800) !== 0;
                  entry.fileComment = decodeBuffer(
                    entry.fileCommentRaw,
                    isUtf8,
                  );
                  entry.fileName = getFileNameLowLevel(
                    entry.generalPurposeBitFlag,
                    entry.fileNameRaw,
                    entry.extraFields,
                    self.strictFileNames,
                  );
                  var errorMessage = validateFileName(entry.fileName);
                  if (errorMessage != null)
                    return emitErrorAndAutoClose(self, new Error(errorMessage));
                } else {
                  entry.fileComment = entry.fileCommentRaw;
                  entry.fileName = entry.fileNameRaw;
                }
                // Maintain API compatibility. See https://github.com/thejoshwolfe/yauzl/issues/47
                entry.comment = entry.fileComment;

                self.readEntryCursor += buffer.length;
                self.entriesRead += 1;

                // Check for the Zip64 Extended Information Extra Field.
                for (var i = 0; i < entry.extraFields.length; i++) {
                  var extraField = entry.extraFields[i];
                  if (extraField.id !== 0x0001) continue;
                  // Found it.

                  var zip64EiefBuffer = extraField.data;
                  var index = 0;
                  // 0 - Original Size          8 bytes
                  if (entry.uncompressedSize === 0xffffffff) {
                    if (index + 8 > zip64EiefBuffer.length) {
                      return emitErrorAndAutoClose(
                        self,
                        new Error(
                          'zip64 extended information extra field does not include uncompressed size',
                        ),
                      );
                    }
                    entry.uncompressedSize = readUInt64LE(
                      zip64EiefBuffer,
                      index,
                    );
                    index += 8;
                  }
                  // 8 - Compressed Size        8 bytes
                  if (entry.compressedSize === 0xffffffff) {
                    if (index + 8 > zip64EiefBuffer.length) {
                      return emitErrorAndAutoClose(
                        self,
                        new Error(
                          'zip64 extended information extra field does not include compressed size',
                        ),
                      );
                    }
                    entry.compressedSize = readUInt64LE(zip64EiefBuffer, index);
                    index += 8;
                  }
                  // 16 - Relative Header Offset 8 bytes
                  if (entry.relativeOffsetOfLocalHeader === 0xffffffff) {
                    if (index + 8 > zip64EiefBuffer.length) {
                      return emitErrorAndAutoClose(
                        self,
                        new Error(
                          'zip64 extended information extra field does not include relative header offset',
                        ),
                      );
                    }
                    entry.relativeOffsetOfLocalHeader = readUInt64LE(
                      zip64EiefBuffer,
                      index,
                    );
                    index += 8;
                  }
                  // 24 - Disk Start Number      4 bytes

                  break;
                }

                // validate file size
                if (self.validateEntrySizes && entry.compressionMethod === 0) {
                  var expectedCompressedSize = entry.uncompressedSize;
                  if (entry.isEncrypted()) {
                    // traditional encryption prefixes the file data with a header
                    expectedCompressedSize += 12;
                  }
                  if (entry.compressedSize !== expectedCompressedSize) {
                    var msg =
                      'compressed/uncompressed size mismatch for stored file: ' +
                      entry.compressedSize +
                      ' != ' +
                      entry.uncompressedSize;
                    return emitErrorAndAutoClose(self, new Error(msg));
                  }
                }

                self.emit('entry', entry);

                if (!self.lazyEntries) self._readEntry();
              },
            );
          },
        );
      };

      ZipFile.prototype.eachEntry = function () {
        const self = this;
        if (!self.lazyEntries)
          throw new Error('eachEntry() requires lazyEntries: true');
        if (self.hasEachEntryBeenCalled)
          throw new Error('eachEntry() must only be called once per ZipFile');
        self.hasEachEntryBeenCalled = true;

        let pendingResolveReject = null;
        self.on('entry', onEntry);
        self.on('end', onEnd);
        self.on('error', onError);
        function cleanup() {
          self.removeListener('entry', onEntry);
          self.removeListener('end', onEnd);
          self.removeListener('error', onError);
          if (self.autoClose) self.close();
        }

        function onEntry(entry) {
          let { resolve } = pendingResolveReject;
          pendingResolveReject = null;
          resolve({ value: entry });
        }
        function onEnd() {
          let { resolve } = pendingResolveReject;
          pendingResolveReject = null;
          cleanup();
          resolve({ done: true });
        }
        function onError(err) {
          let { reject } = pendingResolveReject;
          pendingResolveReject = null;
          cleanup();
          reject(err);
        }

        return {
          [Symbol.asyncIterator]() {
            // Called once by `for await...of`.
            return this;
          },
          next() {
            // Called on each iteration in a `for await...of`.
            const promise = new Promise((resolve, reject) => {
              if (pendingResolveReject != null)
                throw new Error(
                  'next() called before previous Promise was resolved.',
                );
              pendingResolveReject = { resolve, reject };
            });
            self.readEntry();
            return promise;
          },
          return(value) {
            // Called when breaking, returning, throwing out of a `for await...of`.
            cleanup();
            return Promise.resolve({ done: true, value });
          },
          throw(value) {
            // Almost never called. Something about `yield*` maybe?
            cleanup();
            return Promise.reject(value);
          },
        };
      };

      ZipFile.prototype.openReadStream = function (entry, options, callback) {
        var self = this;
        // parameter validation
        var relativeStart = 0;
        var relativeEnd = entry.compressedSize;
        if (callback == null) {
          callback = options;
          options = null;
        }
        if (options == null) {
          options = {};
        } else {
          if (options.decodeFileData === false) {
            // new, simple option
            if (options.decrypt != null) {
              throw new Error(
                'cannot use options.decrypt when options.decodeFileData === false',
              );
            }
            if (options.decompress != null) {
              throw new Error(
                'cannot use options.decompress when options.decodeFileData === false',
              );
            }
            // start and end are allowed
          } else {
            // old, complicated options
            if (options.decrypt != null) {
              if (!entry.isEncrypted()) {
                throw new Error(
                  'options.decrypt can only be specified for encrypted entries. See also option decodeFileData.',
                );
              }
              if (options.decrypt !== false)
                throw new Error(
                  'invalid options.decrypt value: ' + options.decrypt,
                );
              if (entry.isCompressed()) {
                if (options.decompress !== false)
                  throw new Error(
                    'entry is encrypted and compressed, and options.decompress !== false. See also option decodeFileData.',
                  );
              }
            }
            if (options.decompress != null) {
              if (!entry.isCompressed()) {
                throw new Error(
                  'options.decompress can only be specified for compressed entries. See also option decodeFileData.',
                );
              }
              if (
                !(options.decompress === false || options.decompress === true)
              ) {
                throw new Error(
                  'invalid options.decompress value: ' + options.decompress,
                );
              }
              decompress = options.decompress;
            }
          }
          if (options.start != null) {
            relativeStart = options.start;
            if (relativeStart < 0) throw new Error('options.start < 0');
            if (relativeStart > entry.compressedSize)
              throw new Error('options.start > entry.compressedSize');
          }
          if (options.end != null) {
            relativeEnd = options.end;
            if (relativeEnd < 0) throw new Error('options.end < 0');
            if (relativeEnd > entry.compressedSize)
              throw new Error('options.end > entry.compressedSize');
            if (relativeEnd < relativeStart)
              throw new Error('options.end < options.start');
          }
        }
        var rawMode =
          options.decodeFileData === false || // Explicitly requested raw.
          ((entry.compressionMethod === 0 || // Naturally without compression.
            (entry.compressionMethod === 8 && options.decompress === false)) && // Deprecated compression bypass option.
            (!entry.isEncrypted() || // Naturally without encryption.
              options.decrypt === false)); // Deprecated encryption bypass option.
        if (options.start != null || options.end != null) {
          // Ensure slicing deals with raw data.
          if (!rawMode)
            throw new Error(
              'start/end range require options.decodeFileData === false for non-trivial encoded entries.',
            );
        }

        // any further errors can either be caused by the zipfile,
        // or were introduced in a minor version of yauzl,
        // so should be passed to the client rather than thrown.
        if (!self.isOpen) return callback(new Error('closed'));
        if (entry.isEncrypted() && !rawMode) {
          if (options.decrypt !== false)
            return callback(
              new Error(
                'entry is encrypted, and options.decodeFileData !== false',
              ),
            );
        }
        var decompress;
        if (rawMode) {
          decompress = false;
        } else if (entry.compressionMethod === 8) {
          // 8 - The file is Deflated
          decompress = options.decodeFileData !== true;
        } else {
          return callback(
            new Error(
              'unsupported compression method: ' + entry.compressionMethod,
            ),
          );
        }

        self.readLocalFileHeader(
          entry,
          { minimal: true },
          function (err, localFileHeader) {
            if (err) return callback(err);
            self.openReadStreamLowLevel(
              localFileHeader.fileDataStart,
              entry.compressedSize,
              relativeStart,
              relativeEnd,
              decompress,
              entry.uncompressedSize,
              callback,
            );
          },
        );
      };

      ZipFile.prototype.openReadStreamLowLevel = function (
        fileDataStart,
        compressedSize,
        relativeStart,
        relativeEnd,
        decompress,
        uncompressedSize,
        callback,
      ) {
        var self = this;

        var fileDataEnd = fileDataStart + compressedSize;
        var readStream = self.reader.createReadStream({
          start: fileDataStart + relativeStart,
          end: fileDataStart + relativeEnd,
        });
        var endpointStream = readStream;
        if (decompress) {
          var destroyed = false;
          var inflateFilter = zlib.createInflateRaw();
          readStream.on('error', function (err) {
            // setImmediate here because errors can be emitted during the first call to pipe()
            setImmediate(function () {
              if (!destroyed) inflateFilter.emit('error', err);
            });
          });
          readStream.pipe(inflateFilter);

          if (self.validateEntrySizes) {
            endpointStream = new AssertByteCountStream(uncompressedSize);
            inflateFilter.on('error', function (err) {
              // forward zlib errors to the client-visible stream
              setImmediate(function () {
                if (!destroyed) endpointStream.emit('error', err);
              });
            });
            inflateFilter.pipe(endpointStream);
          } else {
            // the zlib filter is the client-visible stream
            endpointStream = inflateFilter;
          }
          // this is part of yauzl's API, so implement this function on the client-visible stream
          installDestroyFn(endpointStream, function () {
            destroyed = true;
            if (inflateFilter !== endpointStream)
              inflateFilter.unpipe(endpointStream);
            readStream.unpipe(inflateFilter);
            // TODO: the inflateFilter may cause a memory leak. see Issue #27.
            readStream.destroy();
          });
        }
        callback(null, endpointStream);
      };

      ZipFile.prototype.readLocalFileHeader = function (
        entry,
        options,
        callback,
      ) {
        var self = this;
        if (callback == null) {
          callback = options;
          options = null;
        }
        if (options == null) options = {};

        self.reader.ref();
        var buffer = newBuffer(30);
        readAndAssertNoEof(
          self.reader,
          buffer,
          0,
          buffer.length,
          entry.relativeOffsetOfLocalHeader,
          function (err) {
            try {
              if (err) return callback(err);
              // 0 - Local file header signature = 0x04034b50
              var signature = buffer.readUInt32LE(0);
              if (signature !== 0x04034b50) {
                return callback(
                  new Error(
                    'invalid local file header signature: 0x' +
                      signature.toString(16),
                  ),
                );
              }

              var fileNameLength = buffer.readUInt16LE(26);
              var extraFieldLength = buffer.readUInt16LE(28);
              var fileDataStart =
                entry.relativeOffsetOfLocalHeader +
                30 +
                fileNameLength +
                extraFieldLength;
              // We now have enough information to do this bounds check.
              if (fileDataStart + entry.compressedSize > self.fileSize) {
                return callback(
                  new Error(
                    'file data overflows file bounds: ' +
                      fileDataStart +
                      ' + ' +
                      entry.compressedSize +
                      ' > ' +
                      self.fileSize,
                  ),
                );
              }

              if (options.minimal) {
                return callback(null, { fileDataStart: fileDataStart });
              }

              var localFileHeader = new LocalFileHeader();
              localFileHeader.fileDataStart = fileDataStart;

              // 4 - Version needed to extract (minimum)
              localFileHeader.versionNeededToExtract = buffer.readUInt16LE(4);
              // 6 - General purpose bit flag
              localFileHeader.generalPurposeBitFlag = buffer.readUInt16LE(6);
              // 8 - Compression method
              localFileHeader.compressionMethod = buffer.readUInt16LE(8);
              // 10 - File last modification time
              localFileHeader.lastModFileTime = buffer.readUInt16LE(10);
              // 12 - File last modification date
              localFileHeader.lastModFileDate = buffer.readUInt16LE(12);
              // 14 - CRC-32
              localFileHeader.crc32 = buffer.readUInt32LE(14);
              // 18 - Compressed size
              localFileHeader.compressedSize = buffer.readUInt32LE(18);
              // 22 - Uncompressed size
              localFileHeader.uncompressedSize = buffer.readUInt32LE(22);
              // 26 - File name length (n)
              localFileHeader.fileNameLength = fileNameLength;
              // 28 - Extra field length (m)
              localFileHeader.extraFieldLength = extraFieldLength;
              // 30 - File name
              // 30+n - Extra field

              buffer = newBuffer(fileNameLength + extraFieldLength);
              self.reader.ref();
              readAndAssertNoEof(
                self.reader,
                buffer,
                0,
                buffer.length,
                entry.relativeOffsetOfLocalHeader + 30,
                function (err) {
                  try {
                    if (err) return callback(err);
                    localFileHeader.fileName = buffer.subarray(
                      0,
                      fileNameLength,
                    );
                    localFileHeader.extraField =
                      buffer.subarray(fileNameLength);
                    return callback(null, localFileHeader);
                  } finally {
                    self.reader.unref();
                  }
                },
              );
            } finally {
              self.reader.unref();
            }
          },
        );
      };

      ZipFile.prototype.openReadStreamPromise = function (entry, options) {
        return new Promise((resolve, reject) => {
          this.openReadStream(entry, options, function (err, readStream) {
            if (err) return reject(err);
            resolve(readStream);
          });
        });
      };
      ZipFile.prototype.openReadStreamLowLevelPromise = function (
        fileDataStart,
        compressedSize,
        relativeStart,
        relativeEnd,
        decompress,
        uncompressedSize,
      ) {
        return new Promise((resolve, reject) => {
          this.openReadStream(
            fileDataStart,
            compressedSize,
            relativeStart,
            relativeEnd,
            decompress,
            uncompressedSize,
            function (err, readStream) {
              if (err) return reject(err);
              resolve(readStream);
            },
          );
        });
      };
      ZipFile.prototype.readLocalFileHeaderPromise = function (entry, options) {
        return new Promise((resolve, reject) => {
          this.readLocalFileHeader(
            entry,
            options,
            function (err, localFileHeader) {
              if (err) return reject(err);
              resolve(localFileHeader);
            },
          );
        });
      };

      function Entry() {}
      Entry.prototype.getLastModDate = function (options) {
        if (options == null) options = {};

        if (!options.forceDosFormat) {
          // Check extended fields.
          for (var i = 0; i < this.extraFields.length; i++) {
            var extraField = this.extraFields[i];
            if (extraField.id === 0x5455) {
              // Info-ZIP "universal timestamp" extended field (`0x5455` aka `"UT"`).
              // See the Info-ZIP source code unix/unix.c:set_extra_field() and zipfile.c:ef_scan_ut_time().
              var data = extraField.data;
              if (data.length < 5) continue; // Too short.
              // The flags define which of the three fields are present: mtime, atime, ctime.
              // We only care about mtime.
              // Also, ctime is never included in practice.
              // And also, atime is only included in the local file header for some reason
              // despite the flags lying about its inclusion in the central header.
              var flags = data[0];
              var HAS_MTIME = 1;
              if (!(flags & HAS_MTIME)) continue; // This will realistically never happen.
              // Although the positions of all of the fields shift around depending on the presence of other fields,
              // mtime is always first if present, and that's the only one we care about.
              var posixTimestamp = data.readInt32LE(1);
              return new Date(posixTimestamp * 1000);
            } else if (extraField.id === 0x000a) {
              var data = extraField.data;
              if (data.length !== 32) continue; // The length is always the same.
              // 4 bytes reserved
              // 2 bytes Tag
              if (data.readUInt16LE(4) !== 1) continue; // Tag1 is actually the only defined Tag.
              // 2 bytes Size
              if (data.readUInt16LE(6) !== 24) continue; // Size is always 24.
              // 8 bytes Mtime
              var hundredNanoSecondsSince1601 =
                data.readUInt32LE(8) + 4294967296 * data.readInt32LE(12);
              // Convert from NTFS to POSIX milliseconds.
              // The big number below is the milliseconds between year 1601 and year 1970
              // (i.e. the negative POSIX timestamp of 1601-01-01 00:00:00Z)
              var millisecondsSince1970 =
                hundredNanoSecondsSince1601 / 10000 - 11644473600000;
              // Note on numeric precision: JavaScript Number objects lose precision above Number.MAX_SAFE_INTEGER,
              // and NTFS timestamps are typically much bigger than that limit.
              // (MAX_SAFE_INTEGER would represent 1629-07-17T23:58:45.475Z.)
              // However, we're losing precision in the conversion from 100nanosecond units to millisecond units anyway,
              // and the time at which we also lose 1-millisecond precision is year 275760, the JavaScript Date limit (by design).
              // Up through the year 2057, this conversion only drops 4 bits of precision,
              // which is well under the 13-14 bits ratio between the milliseconds and 100nanoseconds.
              return new Date(millisecondsSince1970);
            }
          }
        }

        // Fallback to non-extended encoding.
        return dosDateTimeToDate(
          this.lastModFileDate,
          this.lastModFileTime,
          options.timezone,
        );
      };

      Entry.prototype.canDecodeFileData = function () {
        return (
          !this.isEncrypted() &&
          (this.compressionMethod === 0 || this.compressionMethod === 8)
        );
      };
      Entry.prototype.isEncrypted = function () {
        return (this.generalPurposeBitFlag & 0x1) !== 0;
      };
      Entry.prototype.isCompressed = function () {
        return this.compressionMethod === 8;
      };

      function LocalFileHeader() {}

      function dosDateTimeToDate(date, time, timezone) {
        var day = date & 0x1f; // 1-31
        var month = ((date >> 5) & 0xf) - 1; // 1-12, 0-11
        var year = ((date >> 9) & 0x7f) + 1980; // 0-128, 1980-2108

        var millisecond = 0;
        var second = (time & 0x1f) * 2; // 0-29, 0-58 (even numbers)
        var minute = (time >> 5) & 0x3f; // 0-59
        var hour = (time >> 11) & 0x1f; // 0-23

        if (timezone == null || timezone === 'local') {
          return new Date(year, month, day, hour, minute, second, millisecond);
        } else if (timezone === 'UTC') {
          return new Date(
            Date.UTC(year, month, day, hour, minute, second, millisecond),
          );
        } else {
          throw new Error('unrecognized options.timezone: ' + options.timezone);
        }
      }

      function getFileNameLowLevel(
        generalPurposeBitFlag,
        fileNameBuffer,
        extraFields,
        strictFileNames,
      ) {
        var fileName = null;

        // check for Info-ZIP Unicode Path Extra Field (0x7075)
        // see https://github.com/thejoshwolfe/yauzl/issues/33
        for (var i = 0; i < extraFields.length; i++) {
          var extraField = extraFields[i];
          if (extraField.id === 0x7075) {
            if (extraField.data.length < 6) {
              // too short to be meaningful
              continue;
            }
            // Version       1 byte      version of this extra field, currently 1
            if (extraField.data.readUInt8(0) !== 1) {
              // > Changes may not be backward compatible so this extra
              // > field should not be used if the version is not recognized.
              continue;
            }
            // NameCRC32     4 bytes     File Name Field CRC32 Checksum
            var oldNameCrc32 = extraField.data.readUInt32LE(1);
            if (crc32(fileNameBuffer) !== oldNameCrc32) {
              // > If the CRC check fails, this UTF-8 Path Extra Field should be
              // > ignored and the File Name field in the header should be used instead.
              continue;
            }
            // UnicodeName   Variable    UTF-8 version of the entry File Name
            fileName = decodeBuffer(extraField.data.subarray(5), true);
            break;
          }
        }

        if (fileName == null) {
          // The typical case.
          var isUtf8 = (generalPurposeBitFlag & 0x800) !== 0;
          fileName = decodeBuffer(fileNameBuffer, isUtf8);
        }

        if (!strictFileNames) {
          // Allow backslash.
          fileName = fileName.replace(/\\/g, '/');
        }
        return fileName;
      }

      function validateFileName(fileName) {
        if (fileName.indexOf('\\') !== -1) {
          return 'invalid characters in fileName: ' + fileName;
        }
        if (/^[a-zA-Z]:/.test(fileName) || fileName.startsWith('/')) {
          return 'absolute path: ' + fileName;
        }
        if (fileName.split('/').indexOf('..') !== -1) {
          return 'invalid relative path: ' + fileName;
        }
        // all good
        return null;
      }

      function parseExtraFields(extraFieldBuffer) {
        var extraFields = [];
        var i = 0;
        while (i < extraFieldBuffer.length - 3) {
          var headerId = extraFieldBuffer.readUInt16LE(i + 0);
          var dataSize = extraFieldBuffer.readUInt16LE(i + 2);
          var dataStart = i + 4;
          var dataEnd = dataStart + dataSize;
          if (dataEnd > extraFieldBuffer.length)
            throw new Error(
              'extra field length exceeds extra field buffer size',
            );
          var dataBuffer = extraFieldBuffer.subarray(dataStart, dataEnd);
          extraFields.push({
            id: headerId,
            data: dataBuffer,
          });
          i = dataEnd;
        }
        return extraFields;
      }

      function readAndAssertNoEof(
        reader,
        buffer,
        offset,
        length,
        position,
        callback,
      ) {
        if (length === 0) {
          // fs.read will throw an out-of-bounds error if you try to read 0 bytes from a 0 byte file
          return setImmediate(function () {
            callback(null, newBuffer(0));
          });
        }
        reader.read(
          buffer,
          offset,
          length,
          position,
          function (err, bytesRead) {
            if (err) return callback(err);
            if (bytesRead < length) {
              return callback(new Error('unexpected EOF'));
            }
            callback();
          },
        );
      }

      util.inherits(AssertByteCountStream, Transform);
      function AssertByteCountStream(byteCount) {
        Transform.call(this);
        this.actualByteCount = 0;
        this.expectedByteCount = byteCount;
      }
      AssertByteCountStream.prototype._transform = function (
        chunk,
        encoding,
        cb,
      ) {
        this.actualByteCount += chunk.length;
        if (this.actualByteCount > this.expectedByteCount) {
          var msg =
            'too many bytes in the stream. expected ' +
            this.expectedByteCount +
            '. got at least ' +
            this.actualByteCount;
          return cb(new Error(msg));
        }
        cb(null, chunk);
      };
      AssertByteCountStream.prototype._flush = function (cb) {
        if (this.actualByteCount < this.expectedByteCount) {
          var msg =
            'not enough bytes in the stream. expected ' +
            this.expectedByteCount +
            '. got only ' +
            this.actualByteCount;
          return cb(new Error(msg));
        }
        cb();
      };

      util.inherits(RandomAccessReader, EventEmitter);
      function RandomAccessReader() {
        EventEmitter.call(this);
        this.refCount = 0;
      }
      RandomAccessReader.prototype.ref = function () {
        this.refCount += 1;
      };
      RandomAccessReader.prototype.unref = function () {
        var self = this;
        self.refCount -= 1;

        if (self.refCount > 0) return;
        if (self.refCount < 0) throw new Error('invalid unref');

        self.close(onCloseDone);

        function onCloseDone(err) {
          if (err) return self.emit('error', err);
          self.emit('close');
        }
      };
      RandomAccessReader.prototype.createReadStream = function (options) {
        if (options == null) options = {};
        var start = options.start;
        var end = options.end;
        if (start === end) {
          var emptyStream = new PassThrough();
          setImmediate(function () {
            emptyStream.end();
          });
          return emptyStream;
        }
        var stream = this._readStreamForRange(start, end);

        var destroyed = false;
        var refUnrefFilter = new RefUnrefFilter(this);
        stream.on('error', function (err) {
          setImmediate(function () {
            if (!destroyed) refUnrefFilter.emit('error', err);
          });
        });
        installDestroyFn(refUnrefFilter, function () {
          stream.unpipe(refUnrefFilter);
          refUnrefFilter.unref();
          stream.destroy();
        });

        var byteCounter = new AssertByteCountStream(end - start);
        refUnrefFilter.on('error', function (err) {
          setImmediate(function () {
            if (!destroyed) byteCounter.emit('error', err);
          });
        });
        installDestroyFn(byteCounter, function () {
          destroyed = true;
          refUnrefFilter.unpipe(byteCounter);
          refUnrefFilter.destroy();
        });

        return stream.pipe(refUnrefFilter).pipe(byteCounter);
      };
      RandomAccessReader.prototype._readStreamForRange = function (start, end) {
        throw new Error('not implemented');
      };
      RandomAccessReader.prototype.read = function (
        buffer,
        offset,
        length,
        position,
        callback,
      ) {
        var readStream = this.createReadStream({
          start: position,
          end: position + length,
        });
        var writeStream = new Writable();
        var written = 0;
        writeStream._write = function (chunk, encoding, cb) {
          chunk.copy(buffer, offset + written, 0, chunk.length);
          written += chunk.length;
          cb();
        };
        writeStream.on('finish', callback);
        readStream.on('error', function (error) {
          callback(error);
        });
        readStream.pipe(writeStream);
      };
      RandomAccessReader.prototype.close = function (callback) {
        setImmediate(callback);
      };

      util.inherits(RefUnrefFilter, PassThrough);
      function RefUnrefFilter(context) {
        PassThrough.call(this);
        this.context = context;
        this.context.ref();
        this.unreffedYet = false;
      }
      RefUnrefFilter.prototype._flush = function (cb) {
        this.unref();
        cb();
      };
      RefUnrefFilter.prototype.unref = function (cb) {
        if (this.unreffedYet) return;
        this.unreffedYet = true;
        this.context.unref();
      };

      var cp437 =
        '\u0000☺☻♥♦♣♠•◘○◙♂♀♪♫☼►◄↕‼¶§▬↨↑↓→←∟↔▲▼ !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~⌂ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ';
      function decodeBuffer(buffer, isUtf8) {
        if (isUtf8) {
          return buffer.toString('utf8');
        } else {
          var result = '';
          for (var i = 0; i < buffer.length; i++) {
            result += cp437[buffer[i]];
          }
          return result;
        }
      }

      function readUInt64LE(buffer, offset) {
        // There is no native function for this, because we can't actually store 64-bit integers precisely.
        // after 53 bits, JavaScript's Number type (IEEE 754 double) can't store individual integers anymore.
        // but since 53 bits is a whole lot more than 32 bits, we do our best anyway.
        // As of 2020, Node has added support for BigInt, which obviates this whole function,
        // but yauzl hasn't been updated to depend on BigInt (yet?).
        var lower32 = buffer.readUInt32LE(offset);
        var upper32 = buffer.readUInt32LE(offset + 4);
        // we can't use bitshifting here, because JavaScript bitshifting only works on 32-bit integers.
        return upper32 * 0x100000000 + lower32;
        // as long as we're bounds checking the result of this function against the total file size,
        // we'll catch any overflow errors, because we already made sure the total file size was within reason.
      }

      // Node 10 deprecated new Buffer().
      var newBuffer;
      if (typeof Buffer.allocUnsafe === 'function') {
        newBuffer = function (len) {
          return Buffer.allocUnsafe(len);
        };
      } else {
        newBuffer = function (len) {
          return new Buffer(len);
        };
      }

      // Node 8 introduced a proper destroy() implementation on writable streams.
      function installDestroyFn(stream, fn) {
        if (typeof stream.destroy === 'function') {
          // New API.
          stream._destroy = function (err, cb) {
            fn();
            if (cb != null) cb(err);
          };
        } else {
          // Old API.
          stream.destroy = fn;
        }
      }

      function defaultCallback(err) {
        if (err) throw err;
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

    /***/ events (
    /*!*************************!*\
  !*** external "events" ***!
  \*************************/
      module,
    ) {
      'use strict';
      module.exports = require('events');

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

    /***/ 'node:fs' (
    /*!**************************!*\
  !*** external "node:fs" ***!
  \**************************/
      module,
    ) {
      'use strict';
      module.exports = require('node:fs');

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

    /***/ 'node:os' (
    /*!**************************!*\
  !*** external "node:os" ***!
  \**************************/
      module,
    ) {
      'use strict';
      module.exports = require('node:os');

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

    /***/ 'node:stream' (
    /*!******************************!*\
  !*** external "node:stream" ***!
  \******************************/
      module,
    ) {
      'use strict';
      module.exports = require('node:stream');

      /***/
    },

    /***/ 'node:stream/promises' (
    /*!***************************************!*\
  !*** external "node:stream/promises" ***!
  \***************************************/
      module,
    ) {
      'use strict';
      module.exports = require('node:stream/promises');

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

    /***/ stream (
    /*!*************************!*\
  !*** external "stream" ***!
  \*************************/
      module,
    ) {
      'use strict';
      module.exports = require('stream');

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

    /***/ zlib (
    /*!***********************!*\
  !*** external "zlib" ***!
  \***********************/
      module,
    ) {
      'use strict';
      module.exports = require('zlib');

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

    /***/ './src/OS/charsFinder.js' (
    /*!*******************************!*\
  !*** ./src/OS/charsFinder.js ***!
  \*******************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ detectDefaultEveSettingsPath: () =>
          /* binding */ detectDefaultEveSettingsPath,
        /* harmony export */ findLocalCharacterIds: () =>
          /* binding */ findLocalCharacterIds,
        /* harmony export */
      });
      /* harmony import */ var node_fs_promises__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:fs/promises */ 'node:fs/promises');
      /* harmony import */ var node_os__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(/*! node:os */ 'node:os');
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(/*! node:path */ 'node:path');
      /* harmony import */ var _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(
          /*! @/common/constants/appConstants.js */ './src/common/constants/appConstants.js',
        );
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/OS/charsFinder.js

      /**
       * Возвращает базовый путь %LOCALAPPDATA%\CCP\EVE.
       *
       * @returns {string} Путь к корневой папке настроек CCP EVE.
       */
      function getDefaultEveLocalDir() {
        const localAppData = (0,
        _common_helpers_js__WEBPACK_IMPORTED_MODULE_4__.isNonEmptyString)(
          process.env.LOCALAPPDATA,
        )
          ? process.env.LOCALAPPDATA
          : node_path__WEBPACK_IMPORTED_MODULE_2__.join(
              node_os__WEBPACK_IMPORTED_MODULE_1__.homedir(),
              'AppData',
              'Local',
            );

        return node_path__WEBPACK_IMPORTED_MODULE_2__.join(
          localAppData,
          ..._common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_3__
            .EVE_SETTINGS_PATHS.LOCAL_APP_SUBDIRS,
        );
      }

      /**
       * Читает директорию безопасным образом, возвращая пустой массив при ошибке.
       *
       * @param {string} dirPath - Путь к директории.
       * @returns {Promise<import('node:fs').Dirent[]>} Список элементов директории.
       */
      async function safeReadDir(dirPath) {
        try {
          return await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.readdir(
            dirPath,
            { withFileTypes: true },
          );
        } catch {
          return [];
        }
      }

      /**
       * Извлекает ID персонажей из файлов core_char_<id>.dat внутри папки профиля.
       *
       * @param {string} profileDir - Путь к папке settings_*.
       * @param {Set<number>} resultIds - Накопитель уникальных ID.
       * @returns {Promise<void>}
       */
      async function collectIdsFromProfile(profileDir, resultIds) {
        const entries = await safeReadDir(profileDir);

        for (const entry of entries) {
          if (!entry.isFile()) continue;
          const match = entry.name.match(
            _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_3__
              .EVE_SETTINGS_PATHS.CORE_CHAR_FILE_REGEX,
          );
          const charId = match ? Number(match[1]) : 0;
          if (Number.isInteger(charId) && charId > 0) {
            resultIds.add(charId);
          }
        }
      }

      /**
       * Сканирует все папки профилей settings_* внутри указанной установки клиента.
       *
       * @param {string} installDir - Путь к папке *_tranquility.
       * @param {Set<number>} resultIds - Накопитель уникальных ID.
       * @returns {Promise<void>}
       */
      async function scanInstallDirectory(installDir, resultIds) {
        const entries = await safeReadDir(installDir);

        for (const entry of entries) {
          if (
            entry.isDirectory() &&
            entry.name
              .toLowerCase()
              .startsWith(
                _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_3__.EVE_SETTINGS_PATHS.PROFILE_DIR_PREFIX.toLowerCase(),
              )
          ) {
            await collectIdsFromProfile(
              node_path__WEBPACK_IMPORTED_MODULE_2__.join(
                installDir,
                entry.name,
              ),
              resultIds,
            );
          }
        }
      }

      /**
       * Находит стандартную папку установки *_tranquility в %LOCALAPPDATA%\CCP\EVE.
       *
       * @returns {Promise<string>} Путь к найденной папке или корню CCP\EVE.
       */
      async function detectDefaultEveSettingsPath() {
        const rootDir = getDefaultEveLocalDir();
        const entries = await safeReadDir(rootDir);
        const tqDir = entries.find(
          (entry) =>
            entry.isDirectory() &&
            entry.name
              .toLowerCase()
              .endsWith(
                _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_3__
                  .EVE_SETTINGS_PATHS.TRANQUILITY_SUFFIX,
              ),
        );

        return tqDir
          ? node_path__WEBPACK_IMPORTED_MODULE_2__.join(rootDir, tqDir.name)
          : rootDir;
      }

      /**
       * Собирает уникальные ID всех персонажей EVE Online из локальных профилей настроек.
       *
       * @param {string} [customPath=''] - Путь к профилю, установке или корню CCP\EVE.
       * @returns {Promise<{ ok: true, data: number[] } | { ok: false, error: string }>} Массив ID.
       */
      async function findLocalCharacterIds(customPath = '') {
        try {
          const targetPath = (0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_4__.isNonEmptyString)(
            customPath,
          )
            ? node_path__WEBPACK_IMPORTED_MODULE_2__.resolve(customPath.trim())
            : getDefaultEveLocalDir();

          const baseName = node_path__WEBPACK_IMPORTED_MODULE_2__
            .basename(targetPath)
            .toLowerCase();
          const uniqueIds = new Set();

          if (
            baseName.startsWith(
              _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_3__.EVE_SETTINGS_PATHS.PROFILE_DIR_PREFIX.toLowerCase(),
            )
          ) {
            await collectIdsFromProfile(targetPath, uniqueIds);
            return { ok: true, data: [...uniqueIds] };
          }

          if (
            baseName.endsWith(
              _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_3__
                .EVE_SETTINGS_PATHS.TRANQUILITY_SUFFIX,
            )
          ) {
            await scanInstallDirectory(targetPath, uniqueIds);
            return { ok: true, data: [...uniqueIds] };
          }

          const rootEntries = await safeReadDir(targetPath);
          for (const entry of rootEntries) {
            if (
              entry.isDirectory() &&
              entry.name
                .toLowerCase()
                .endsWith(
                  _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_3__
                    .EVE_SETTINGS_PATHS.TRANQUILITY_SUFFIX,
                )
            ) {
              await scanInstallDirectory(
                node_path__WEBPACK_IMPORTED_MODULE_2__.join(
                  targetPath,
                  entry.name,
                ),
                uniqueIds,
              );
            }
          }

          return { ok: true, data: [...uniqueIds] };
        } catch (error) {
          console.error(
            '[OS:charsFinder] Ошибка сканирования персонажей:',
            error,
          );
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Ошибка поиска персонажей на диске',
          };
        }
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

    /***/ './src/OS/dirFinder.js' (
    /*!*****************************!*\
  !*** ./src/OS/dirFinder.js ***!
  \*****************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ findSdeDirectory: () =>
          /* binding */ findSdeDirectory,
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
      // ./src/OS/dirFinder.js

      /**
       * Извлекает номер сборки из имени папки вида eve-online-static-data-3844434-jsonl.
       *
       * @param {string} dirName - Имя директории.
       * @param {string} prefix - Ожидаемый префикс папки.
       * @param {string} suffix - Ожидаемый суффикс папки.
       * @returns {number} Целочисленный номер сборки или 0.
       */
      function parseBuildFromDirName(dirName, prefix, suffix) {
        if (!dirName.startsWith(prefix) || !dirName.endsWith(suffix)) {
          return 0;
        }

        const rawBuild = dirName.slice(
          prefix.length,
          dirName.length - suffix.length,
        );
        const parsed = Number(rawBuild);
        return Number.isInteger(parsed) && parsed > 0 ? parsed : 0;
      }

      /**
       * Ищет директорию SDE в рабочей папке по заданному префиксу.
       *
       * @param {string} parentDir - Абсолютный путь к родительской папке.
       * @param {string} prefix - Префикс имени папки.
       * @param {string} suffix - Суффикс имени папки.
       * @returns {Promise<{
       *   ok: true,
       *   data: { dirName: string, dirPath: string, buildNumber: number } | null
       * } | { ok: false, error: string }>} Результат поиска.
       */
      async function findSdeDirectory(parentDir, prefix, suffix) {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_2__.isNonEmptyString)(
            parentDir,
          ) ||
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_2__.isNonEmptyString)(
            prefix,
          )
        ) {
          return {
            ok: false,
            error: 'Некорректные параметры поиска директории SDE',
          };
        }

        try {
          const entries =
            await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.readdir(
              parentDir,
              { withFileTypes: true },
            );
          const match = entries.find(
            (entry) => entry.isDirectory() && entry.name.startsWith(prefix),
          );

          if (!match) {
            return { ok: true, data: null };
          }

          return {
            ok: true,
            data: {
              dirName: match.name,
              dirPath: node_path__WEBPACK_IMPORTED_MODULE_1__.join(
                parentDir,
                match.name,
              ),
              buildNumber: parseBuildFromDirName(match.name, prefix, suffix),
            },
          };
        } catch (error) {
          console.error(`[OS:dirFinder] Ошибка чтения "${parentDir}":`, error);
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Ошибка поиска папки SDE',
          };
        }
      }

      /***/
    },

    /***/ './src/OS/dirRemove.js' (
    /*!*****************************!*\
  !*** ./src/OS/dirRemove.js ***!
  \*****************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ dirRemove: () => /* binding */ dirRemove,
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
      // ./src/OS/dirRemove.js

      /**
       * Проверяет корректность пути директории, запрещает операции внутри asar-архива
       * и блокирует случайное удаление корневого диска/файловой системы.
       *
       * @param {unknown} dirPath - Путь к директории.
       * @returns {boolean} true, если путь валиден и безопасен для удаления.
       */
      function isSafeDirPath(dirPath) {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_2__.isNonEmptyString)(
            dirPath,
          )
        ) {
          return false;
        }

        const normalized =
          node_path__WEBPACK_IMPORTED_MODULE_1__.normalize(dirPath);
        if (normalized.toLowerCase().includes('.asar')) {
          return false;
        }

        const parsed = node_path__WEBPACK_IMPORTED_MODULE_1__.parse(normalized);
        return parsed.root !== normalized;
      }

      /**
       * Рекурсивно удаляет директорию со всем содержимым (если она существует).
       *
       * @param {string} dirPath - Абсолютный путь к директории.
       * @returns {Promise<boolean>} true при успехе, false при ошибке.
       */
      async function dirRemove(dirPath) {
        if (!isSafeDirPath(dirPath)) {
          console.error(
            '[OS:dirRemove] Некорректный или опасный путь директории:',
            dirPath,
          );
          return false;
        }

        try {
          await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.rm(dirPath, {
            recursive: true,
            force: true,
          });
          return true;
        } catch (error) {
          console.error(
            `[OS:dirRemove] Ошибка удаления директории "${dirPath}":`,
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

    /***/ './src/OS/fileDownloader.js' (
    /*!**********************************!*\
  !*** ./src/OS/fileDownloader.js ***!
  \**********************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ downloadFile: () => /* binding */ downloadFile,
        /* harmony export */
      });
      /* harmony import */ var node_fs__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:fs */ 'node:fs');
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(/*! node:path */ 'node:path');
      /* harmony import */ var node_stream__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(/*! node:stream */ 'node:stream');
      /* harmony import */ var node_stream_promises__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(/*! node:stream/promises */ 'node:stream/promises');
      /* harmony import */ var _OS_dirCreate_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(/*! @/OS/dirCreate.js */ './src/OS/dirCreate.js');
      /* harmony import */ var _OS_fileDelete_js__WEBPACK_IMPORTED_MODULE_5__ =
        __webpack_require__(/*! @/OS/fileDelete.js */ './src/OS/fileDelete.js');
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_6__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/OS/fileDownloader.js

      const DEFAULT_TIMEOUT_MS = 30000;

      /**
       * Проверяет безопасность целевого пути сохранения файла.
       *
       * @param {unknown} destPath - Путь для сохранения файла.
       * @returns {boolean} true, если путь валиден и не затрагивает .asar.
       */
      function isValidDestPath(destPath) {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_6__.isNonEmptyString)(
            destPath,
          )
        ) {
          return false;
        }
        return !node_path__WEBPACK_IMPORTED_MODULE_1__
          .normalize(destPath)
          .toLowerCase()
          .includes('.asar');
      }

      /**
       * Скачивает файл по URL на диск потоком с защитой от обрыва и превышения таймаута.
       *
       * @param {string} url - Ссылка на скачиваемый файл.
       * @param {string} destPath - Абсолютный путь сохранения на диске.
       * @param {number} [timeoutMs=30000] - Таймаут запроса в миллисекундах.
       * @returns {Promise<{
       *   ok: true,
       *   data: { filePath: string, bytesWritten: number }
       * } | { ok: false, error: string }>} Результат загрузки.
       */
      async function downloadFile(
        url,
        destPath,
        timeoutMs = DEFAULT_TIMEOUT_MS,
      ) {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_6__.isNonEmptyString)(
            url,
          ) ||
          !isValidDestPath(destPath)
        ) {
          return { ok: false, error: 'Некорректный URL или путь назначения' };
        }

        const resolvedPath =
          node_path__WEBPACK_IMPORTED_MODULE_1__.resolve(destPath);
        if (
          !(await (0, _OS_dirCreate_js__WEBPACK_IMPORTED_MODULE_4__.dirCreate)(
            node_path__WEBPACK_IMPORTED_MODULE_1__.dirname(resolvedPath),
          ))
        ) {
          return {
            ok: false,
            error: 'Не удалось создать директорию для загрузки',
          };
        }

        try {
          const response = await fetch(url, {
            signal: AbortSignal.timeout(timeoutMs),
          });

          if (!response.ok || !response.body) {
            return {
              ok: false,
              error: `Ошибка HTTP ${response.status} при скачивании файла`,
            };
          }

          const writeStream =
            node_fs__WEBPACK_IMPORTED_MODULE_0__.createWriteStream(
              resolvedPath,
            );
          await (0, node_stream_promises__WEBPACK_IMPORTED_MODULE_3__.pipeline)(
            node_stream__WEBPACK_IMPORTED_MODULE_2__.Readable.fromWeb(
              response.body,
            ),
            writeStream,
          );

          return {
            ok: true,
            data: {
              filePath: resolvedPath,
              bytesWritten: writeStream.bytesWritten,
            },
          };
        } catch (error) {
          await (0, _OS_fileDelete_js__WEBPACK_IMPORTED_MODULE_5__.fileDelete)(
            resolvedPath,
          );
          console.error(`[OS:fileDownloader] Сбой загрузки "${url}":`, error);
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Ошибка сетевой загрузки',
          };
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

    /***/ './src/OS/zipExtractor.js' (
    /*!********************************!*\
  !*** ./src/OS/zipExtractor.js ***!
  \********************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ extractZipArchive: () =>
          /* binding */ extractZipArchive,
        /* harmony export */
      });
      /* harmony import */ var node_fs__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:fs */ 'node:fs');
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(/*! node:path */ 'node:path');
      /* harmony import */ var node_stream_promises__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(/*! node:stream/promises */ 'node:stream/promises');
      /* harmony import */ var yauzl__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(/*! yauzl */ './node_modules/yauzl/index.js');
      /* harmony import */ var _OS_dirCreate_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(/*! @/OS/dirCreate.js */ './src/OS/dirCreate.js');
      /* harmony import */ var _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_5__ =
        __webpack_require__(
          /*! @/OS/fileChecker.js */ './src/OS/fileChecker.js',
        );
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_6__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/OS/zipExtractor.js

      function resolveSafeEntryPath(targetDir, entryFileName) {
        const rootPath =
          node_path__WEBPACK_IMPORTED_MODULE_1__.resolve(targetDir);
        if (rootPath.toLowerCase().includes('.asar')) return null;
        const destPath = node_path__WEBPACK_IMPORTED_MODULE_1__.resolve(
          rootPath,
          entryFileName,
        );
        const relative = node_path__WEBPACK_IMPORTED_MODULE_1__.relative(
          rootPath,
          destPath,
        );
        return relative.startsWith('..') ||
          node_path__WEBPACK_IMPORTED_MODULE_1__.isAbsolute(relative)
          ? null
          : destPath;
      }

      function openReadStreamAsync(zipFile, entry) {
        return new Promise((resolve, reject) => {
          zipFile.openReadStream(entry, (err, stream) =>
            err ? reject(err) : resolve(stream),
          );
        });
      }

      async function extractEntry(zipFile, entry, destPath) {
        if (entry.fileName.endsWith('/')) {
          await (0, _OS_dirCreate_js__WEBPACK_IMPORTED_MODULE_4__.dirCreate)(
            destPath,
          );
          return;
        }
        await (0, _OS_dirCreate_js__WEBPACK_IMPORTED_MODULE_4__.dirCreate)(
          node_path__WEBPACK_IMPORTED_MODULE_1__.dirname(destPath),
        );
        const readStream = await openReadStreamAsync(zipFile, entry);
        await (0, node_stream_promises__WEBPACK_IMPORTED_MODULE_2__.pipeline)(
          readStream,
          node_fs__WEBPACK_IMPORTED_MODULE_0__.createWriteStream(destPath),
        );
      }

      function processArchive(zipPath, targetDir) {
        return new Promise((resolve, reject) => {
          yauzl__WEBPACK_IMPORTED_MODULE_3__.open(
            zipPath,
            { lazyEntries: true },
            (openErr, zipFile) => {
              if (openErr || !zipFile)
                return reject(openErr ?? new Error('Не удалось открыть ZIP'));
              let extractedFiles = 0;

              zipFile.on('error', reject);
              zipFile.on('end', () =>
                resolve({
                  extractedFiles,
                  targetDir:
                    node_path__WEBPACK_IMPORTED_MODULE_1__.resolve(targetDir),
                }),
              );
              zipFile.on('entry', async (entry) => {
                try {
                  const destPath = resolveSafeEntryPath(
                    targetDir,
                    entry.fileName,
                  );
                  if (!destPath)
                    throw new Error(
                      `Небезопасный путь (Zip-Slip): ${entry.fileName}`,
                    );
                  await extractEntry(zipFile, entry, destPath);
                  if (!entry.fileName.endsWith('/')) extractedFiles += 1;
                  zipFile.readEntry();
                } catch (err) {
                  zipFile.close();
                  reject(err);
                }
              });
              zipFile.readEntry();
            },
          );
        });
      }

      /**
       * Распаковывает ZIP-архив в указанную директорию с помощью yauzl.
       *
       * @param {string} zipPath - Абсолютный путь к ZIP-файлу.
       * @param {string} targetDir - Абсолютный путь к целевой папке распаковки.
       * @returns {Promise<{ ok: true, data: { extractedFiles: number, targetDir: string } } | { ok: false, error: string }>}
       */
      async function extractZipArchive(zipPath, targetDir) {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_6__.isNonEmptyString)(
            zipPath,
          ) ||
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_6__.isNonEmptyString)(
            targetDir,
          )
        ) {
          return {
            ok: false,
            error: 'Некорректные пути архива или назначения',
          };
        }
        if (
          !(await (0,
          _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_5__.fileChecker)(
            zipPath,
          )) ||
          !(await (0, _OS_dirCreate_js__WEBPACK_IMPORTED_MODULE_4__.dirCreate)(
            targetDir,
          ))
        ) {
          return {
            ok: false,
            error: `Архив не найден или не создана папка: ${zipPath}`,
          };
        }

        try {
          const data = await processArchive(zipPath, targetDir);
          return { ok: true, data };
        } catch (error) {
          console.error(
            `[OS:zipExtractor] Ошибка распаковки "${zipPath}":`,
            error,
          );
          return {
            ok: false,
            error: error instanceof Error ? error.message : 'Сбой распаковки',
          };
        }
      }

      /***/
    },

    /***/ './src/OS/zipValidator.js' (
    /*!********************************!*\
  !*** ./src/OS/zipValidator.js ***!
  \********************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ validateZipIntegrity: () =>
          /* binding */ validateZipIntegrity,
        /* harmony export */
      });
      /* harmony import */ var yauzl__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! yauzl */ './node_modules/yauzl/index.js');
      /* harmony import */ var _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/OS/fileChecker.js */ './src/OS/fileChecker.js',
        );
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/OS/zipValidator.js

      /**
       * Проверяет целостность ZIP-архива (чтение оглавления и наличие файлов).
       *
       * @param {string} zipPath - Абсолютный путь к ZIP-архиву.
       * @returns {Promise<boolean>} true, если архив валиден и не пуст; иначе false.
       */
      async function validateZipIntegrity(zipPath) {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_2__.isNonEmptyString)(
            zipPath,
          ) ||
          !(await (0,
          _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_1__.fileChecker)(zipPath))
        ) {
          return false;
        }

        return new Promise((resolve) => {
          yauzl__WEBPACK_IMPORTED_MODULE_0__.open(
            zipPath,
            { lazyEntries: true },
            (openErr, zipFile) => {
              if (openErr || !zipFile) {
                console.error(
                  `[OS:zipValidator] Архив повреждён "${zipPath}":`,
                  openErr,
                );
                resolve(false);
                return;
              }

              const isValid = zipFile.entryCount > 0;
              zipFile.close();
              resolve(isValid);
            },
          );
        });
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

    /***/ './src/backEnd/modules/getCharsName.js' (
    /*!*********************************************!*\
  !*** ./src/backEnd/modules/getCharsName.js ***!
  \*********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ getCharsName: () => /* binding */ getCharsName,
        /* harmony export */
      });
      /* harmony import */ var _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(
          /*! @/common/constants/esiConstants.js */ './src/common/constants/esiConstants.js',
        );
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/backEnd/modules/getCharsName.js

      /**
       * Преобразует ответ ESI /universe/names/ в формат [{ charName, charId }].
       *
       * @param {unknown} payload - Сырой JSON-ответ от ESI.
       * @returns {Array<{ charName: string, charId: number }>} Список персонажей.
       */
      function mapEsiCharacters(payload) {
        if (!Array.isArray(payload)) {
          return [];
        }

        return payload
          .filter(
            (item) =>
              item &&
              item.category ===
                _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__
                  .ESI_API.CHARACTER_CATEGORY &&
              Number.isInteger(item.id) &&
              (0,
              _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__.isNonEmptyString)(
                item.name,
              ),
          )
          .map((item) => ({
            charName: item.name.trim(),
            charId: item.id,
          }));
      }

      /**
       * Получает имена персонажей по массиву их ID через публичный эндпоинт ESI.
       *
       * @param {number[]} charIds - Массив уникальных ID персонажей.
       * @param {number} [timeoutMs=ESI_API.DEFAULT_TIMEOUT_MS] - Таймаут запроса в мс.
       * @returns {Promise<{
       *   ok: true,
       *   data: Array<{ charName: string, charId: number }>
       * } | { ok: false, error: string }>} Результат запроса имён.
       */
      async function getCharsName(
        charIds,
        timeoutMs = _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__
          .ESI_API.DEFAULT_TIMEOUT_MS,
      ) {
        if (!Array.isArray(charIds) || charIds.length === 0) {
          return { ok: true, data: [] };
        }

        const validIds = [...new Set(charIds)].filter(
          (id) => Number.isInteger(id) && id > 0,
        );

        if (validIds.length === 0) {
          return { ok: true, data: [] };
        }

        try {
          const response = await fetch(
            _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__
              .ESI_API.NAMES_URL,
            {
              method: 'POST',
              headers: {
                Accept:
                  _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__
                    .SDE_HTTP.ACCEPT_HEADER,
                'Content-Type':
                  _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__
                    .SDE_HTTP.ACCEPT_HEADER,
                'User-Agent':
                  _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__
                    .SDE_HTTP.USER_AGENT,
              },
              body: JSON.stringify(validIds),
              signal: AbortSignal.timeout(timeoutMs),
            },
          );

          if (!response.ok) {
            return { ok: false, error: `ESI HTTP ${response.status}` };
          }

          const rawData = await response.json();
          return { ok: true, data: mapEsiCharacters(rawData) };
        } catch (error) {
          console.error(
            '[backEnd:getCharsName] Ошибка запроса имён персонажей:',
            error,
          );
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Ошибка получения имён из ESI',
          };
        }
      }

      /***/
    },

    /***/ './src/backEnd/modules/sdeChecker.js' (
    /*!*******************************************!*\
  !*** ./src/backEnd/modules/sdeChecker.js ***!
  \*******************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ buildSdeZipUrl: () => /* binding */ buildSdeZipUrl,
        /* harmony export */ checkLatestSdeBuild: () =>
          /* binding */ checkLatestSdeBuild,
        /* harmony export */
      });
      /* harmony import */ var _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(
          /*! @/common/constants/esiConstants.js */ './src/common/constants/esiConstants.js',
        );
      /* harmony import */ var _common_constants_defaultSettings_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/common/constants/defaultSettings.js */ './src/common/constants/defaultSettings.js',
        );
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/backEnd/modules/sdeChecker.js

      /**
       * Формирует прямую ссылку на ZIP-архив JSONL по номеру сборки.
       *
       * @param {number} buildNumber - Номер сборки SDE.
       * @returns {string} Полный URL архива или пустая строка при невалидном номере.
       */
      function buildSdeZipUrl(buildNumber) {
        if (!Number.isInteger(buildNumber) || buildNumber <= 0) {
          return '';
        }
        return `${_common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__.SDE_ENDPOINTS.ZIP_URL_PREFIX}${buildNumber}${_common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__.SDE_ENDPOINTS.ZIP_URL_SUFFIX}`;
      }

      /**
       * Формирует HTTP-заголовки запроса с учётом сохранённого ETag.
       *
       * @param {string} savedEtag - Сохранённый ETag из настроек.
       * @returns {Record<string, string>} Объект заголовков.
       */
      function buildRequestHeaders(savedEtag) {
        const headers = {
          Accept:
            _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__
              .SDE_HTTP.ACCEPT_HEADER,
          'User-Agent':
            _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__
              .SDE_HTTP.USER_AGENT,
        };

        if (
          (0, _common_helpers_js__WEBPACK_IMPORTED_MODULE_2__.isNonEmptyString)(
            savedEtag,
          )
        ) {
          headers['If-None-Match'] = savedEtag.trim();
        }

        return headers;
      }

      /**
       * Извлекает целочисленный номер сборки из JSON-ответа сервера.
       *
       * @param {unknown} payload - Тело ответа сервера.
       * @returns {number | null} Валидный номер сборки или null.
       */
      function extractBuildNumber(payload) {
        if (!payload || typeof payload !== 'object') {
          return null;
        }

        const rawValue =
          payload.buildNumber ??
          payload.build_number ??
          payload.version ??
          null;
        const parsed = Number(rawValue);

        return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
      }

      /**
       * Проверяет наличие новой сборки EVE Online Static Data на сервере CCP.
       *
       * @param {{
       *   etag?: string,
       *   buildNumber?: number,
       *   timeoutMs?: number
       * }} [options={}] - Параметры текущей локальной сборки и таймаут запроса.
       * @returns {Promise<{
       *   ok: true,
       *   data: {
       *     hasUpdate: boolean,
       *     buildNumber: number,
       *     etag: string,
       *     zipUrl: string
       *   }
       * } | { ok: false, error: string }>} Результат проверки.
       */
      async function checkLatestSdeBuild(options = {}) {
        const currentEtag = (0,
        _common_helpers_js__WEBPACK_IMPORTED_MODULE_2__.isNonEmptyString)(
          options.etag,
        )
          ? options.etag.trim()
          : '';
        const currentBuild = Number.isInteger(options.buildNumber)
          ? options.buildNumber
          : 0;
        const timeoutMs =
          Number.isInteger(options.timeoutMs) && options.timeoutMs > 0
            ? options.timeoutMs
            : _common_constants_defaultSettings_js__WEBPACK_IMPORTED_MODULE_1__
                .DEFAULT_SETTINGS.system.esiTimeoutMs;

        try {
          const response = await fetch(
            _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__
              .SDE_ENDPOINTS.LATEST_URL,
            {
              headers: buildRequestHeaders(currentEtag),
              signal: AbortSignal.timeout(timeoutMs),
            },
          );

          const responseEtag =
            response.headers.get('etag')?.trim() ?? currentEtag;

          if (
            response.status ===
            _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_0__
              .SDE_HTTP.STATUS_NOT_MODIFIED
          ) {
            return {
              ok: true,
              data: {
                hasUpdate: false,
                buildNumber: currentBuild,
                etag: responseEtag,
                zipUrl: buildSdeZipUrl(currentBuild),
              },
            };
          }

          if (!response.ok) {
            return {
              ok: false,
              error: `Сервер SDE вернул статус HTTP ${response.status}`,
            };
          }

          const body = await response.json();
          const latestBuild = extractBuildNumber(body);

          if (!latestBuild) {
            return {
              ok: false,
              error: 'Не удалось извлечь buildNumber из ответа сервера SDE',
            };
          }

          const hasUpdate = latestBuild !== currentBuild || currentBuild <= 0;
          return {
            ok: true,
            data: {
              hasUpdate,
              buildNumber: latestBuild,
              etag: responseEtag,
              zipUrl: buildSdeZipUrl(latestBuild),
            },
          };
        } catch (error) {
          console.error('[sdeChecker] Ошибка запроса к серверу SDE:', error);
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Сетевая ошибка при проверке SDE',
          };
        }
      }

      /***/
    },

    /***/ './src/backEnd/modules/sdeDownloader.js' (
    /*!**********************************************!*\
  !*** ./src/backEnd/modules/sdeDownloader.js ***!
  \**********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ downloadSdeArchive: () =>
          /* binding */ downloadSdeArchive,
        /* harmony export */
      });
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:path */ 'node:path');
      /* harmony import */ var _OS_fileDownloader_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/OS/fileDownloader.js */ './src/OS/fileDownloader.js',
        );
      /* harmony import */ var _OS_fileDelete_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(/*! @/OS/fileDelete.js */ './src/OS/fileDelete.js');
      /* harmony import */ var _OS_zipValidator_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(
          /*! @/OS/zipValidator.js */ './src/OS/zipValidator.js',
        );
      /* harmony import */ var _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(
          /*! @/common/constants/esiConstants.js */ './src/common/constants/esiConstants.js',
        );
      /* harmony import */ var _common_constants_defaultSettings_js__WEBPACK_IMPORTED_MODULE_5__ =
        __webpack_require__(
          /*! @/common/constants/defaultSettings.js */ './src/common/constants/defaultSettings.js',
        );
      /* harmony import */ var _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_6__ =
        __webpack_require__(
          /*! @/common/constants/ipcConstants.js */ './src/common/constants/ipcConstants.js',
        );
      /* harmony import */ var _electron_window_js__WEBPACK_IMPORTED_MODULE_7__ =
        __webpack_require__(
          /*! @/electron/window.js */ './src/electron/window.js',
        );
      // ./src/backEnd/modules/sdeDownloader.js

      function sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
      }

      function normalizeRetryCount(rawValue) {
        return Number.isInteger(rawValue) && rawValue >= 0
          ? rawValue
          : _common_constants_defaultSettings_js__WEBPACK_IMPORTED_MODULE_5__
              .DEFAULT_SETTINGS.system.countTryLoadZip;
      }

      async function runAttemptLoop(
        zipUrl,
        tempZipPath,
        maxAttempts,
        timeoutMs,
      ) {
        for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
          (0,
          _electron_window_js__WEBPACK_IMPORTED_MODULE_7__.sendToMainWindow)(
            _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_6__
              .IPC_CHANNELS.SDE_STATUS_UPDATE,
            {
              text: `Скачивание SDE: попытка ${attempt} из ${maxAttempts}...`,
            },
          );

          const downloadRes = await (0,
          _OS_fileDownloader_js__WEBPACK_IMPORTED_MODULE_1__.downloadFile)(
            zipUrl,
            tempZipPath,
            timeoutMs,
          );
          if (
            downloadRes.ok &&
            (await (0,
            _OS_zipValidator_js__WEBPACK_IMPORTED_MODULE_3__.validateZipIntegrity)(
              tempZipPath,
            ))
          ) {
            return true;
          }

          await (0, _OS_fileDelete_js__WEBPACK_IMPORTED_MODULE_2__.fileDelete)(
            tempZipPath,
          );
          if (attempt < maxAttempts) {
            await sleep(
              _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_4__
                .SDE_STORAGE.RETRY_DELAY_MS,
            );
          }
        }
        return false;
      }

      /**
       * Скачивает архив SDE в рабочую папку с повторами и запросом при неудаче.
       *
       * @param {{
       *   workDir: string,
       *   zipUrl: string,
       *   countTryLoadZip?: number,
       *   esiTimeoutMs?: number,
       *   isUpdate?: boolean
       * }} params - Параметры загрузки.
       * @returns {Promise<{ ok: true, data: string } | { ok: false, error: string }>} Путь к ZIP.
       */
      async function downloadSdeArchive(params) {
        const { workDir, zipUrl, isUpdate = false } = params;
        const maxAttempts = normalizeRetryCount(params.countTryLoadZip);
        const baseTimeout =
          params.esiTimeoutMs ||
          _common_constants_defaultSettings_js__WEBPACK_IMPORTED_MODULE_5__
            .DEFAULT_SETTINGS.system.esiTimeoutMs;
        const timeoutMs =
          baseTimeout *
          _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_4__
            .SDE_STORAGE.DOWNLOAD_TIMEOUT_MULTIPLIER;
        const tempZipPath = node_path__WEBPACK_IMPORTED_MODULE_0__.join(
          workDir,
          _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_4__
            .SDE_STORAGE.TEMP_ZIP_NAME,
        );

        const retryMessage = isUpdate
          ? 'Не удалось скачать обновления SDE. Повторить попытку?'
          : 'Не удалось скачать архив SDE. Повторить попытку?';

        while (true) {
          if (
            await runAttemptLoop(zipUrl, tempZipPath, maxAttempts, timeoutMs)
          ) {
            return { ok: true, data: tempZipPath };
          }

          const decision = await (0,
          _electron_window_js__WEBPACK_IMPORTED_MODULE_7__.openSdePromptAndWait)(
            {
              mode: 'retry',
              message: retryMessage,
            },
          );
          if (decision !== 'accept') {
            return { ok: false, error: 'Пользователь пропустил загрузку SDE' };
          }
        }
      }

      /***/
    },

    /***/ './src/backEnd/modules/sdeInstaller.js' (
    /*!*********************************************!*\
  !*** ./src/backEnd/modules/sdeInstaller.js ***!
  \*********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ installSdeRelease: () =>
          /* binding */ installSdeRelease,
        /* harmony export */
      });
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:path */ 'node:path');
      /* harmony import */ var _OS_dirCreate_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(/*! @/OS/dirCreate.js */ './src/OS/dirCreate.js');
      /* harmony import */ var _OS_dirRemove_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(/*! @/OS/dirRemove.js */ './src/OS/dirRemove.js');
      /* harmony import */ var _OS_fileDelete_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(/*! @/OS/fileDelete.js */ './src/OS/fileDelete.js');
      /* harmony import */ var _OS_zipExtractor_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(
          /*! @/OS/zipExtractor.js */ './src/OS/zipExtractor.js',
        );
      /* harmony import */ var _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_5__ =
        __webpack_require__(
          /*! @/backEnd/modules/settingsStorage.js */ './src/backEnd/modules/settingsStorage.js',
        );
      /* harmony import */ var _backEnd_modules_sdeLibraryBuilder_js__WEBPACK_IMPORTED_MODULE_6__ =
        __webpack_require__(
          /*! @/backEnd/modules/sdeLibraryBuilder.js */ './src/backEnd/modules/sdeLibraryBuilder.js',
        );
      /* harmony import */ var _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_7__ =
        __webpack_require__(
          /*! @/common/constants/esiConstants.js */ './src/common/constants/esiConstants.js',
        );
      /* harmony import */ var _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_8__ =
        __webpack_require__(
          /*! @/common/constants/ipcConstants.js */ './src/common/constants/ipcConstants.js',
        );
      /* harmony import */ var _electron_window_js__WEBPACK_IMPORTED_MODULE_9__ =
        __webpack_require__(
          /*! @/electron/window.js */ './src/electron/window.js',
        );
      // ./src/backEnd/modules/sdeInstaller.js

      /**
       * Устанавливает распакованный архив SDE в рабочую папку и обновляет библиотеки и настройки.
       *
       * @param {{
       *   workDir: string,
       *   tempZipPath: string,
       *   oldSdeDirPath?: string | null,
       *   buildNumber: number,
       *   etag: string,
       *   settings: Record<string, any>
       * }} params - Параметры установки.
       * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Итог.
       */
      async function installSdeRelease(params) {
        const {
          workDir,
          tempZipPath,
          oldSdeDirPath,
          buildNumber,
          etag,
          settings,
        } = params;
        const targetDirName = `${_common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_7__.SDE_STORAGE.DIR_PREFIX}${buildNumber}${_common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_7__.SDE_STORAGE.DIR_SUFFIX}`;
        const targetDirPath = node_path__WEBPACK_IMPORTED_MODULE_0__.join(
          workDir,
          targetDirName,
        );

        try {
          (0,
          _electron_window_js__WEBPACK_IMPORTED_MODULE_9__.sendToMainWindow)(
            _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_8__
              .IPC_CHANNELS.SDE_STATUS_UPDATE,
            {
              text: `Распаковка SDE (${targetDirName})...`,
            },
          );

          if (
            oldSdeDirPath &&
            !(await (0,
            _OS_dirRemove_js__WEBPACK_IMPORTED_MODULE_2__.dirRemove)(
              oldSdeDirPath,
            ))
          ) {
            return {
              ok: false,
              error: 'Не удалось удалить устаревшую папку SDE',
            };
          }

          if (
            !(await (0,
            _OS_dirCreate_js__WEBPACK_IMPORTED_MODULE_1__.dirCreate)(
              targetDirPath,
            ))
          ) {
            return {
              ok: false,
              error: `Не удалось создать папку ${targetDirName}`,
            };
          }

          const extractRes = await (0,
          _OS_zipExtractor_js__WEBPACK_IMPORTED_MODULE_4__.extractZipArchive)(
            tempZipPath,
            targetDirPath,
          );
          if (!extractRes.ok) return extractRes;

          const libsValid = await (0,
          _backEnd_modules_sdeLibraryBuilder_js__WEBPACK_IMPORTED_MODULE_6__.checkSdeLibrariesValid)(
            workDir,
            buildNumber,
          );
          if (!libsValid) {
            const rebuildRes = await (0,
            _backEnd_modules_sdeLibraryBuilder_js__WEBPACK_IMPORTED_MODULE_6__.rebuildSdeLibraries)(
              workDir,
              targetDirPath,
              buildNumber,
            );
            if (!rebuildRes.ok) return rebuildRes;
          }

          const updatedSettings = structuredClone(settings);
          updatedSettings.sde = { etag, buildNumber };
          const saveRes = await (0,
          _backEnd_modules_settingsStorage_js__WEBPACK_IMPORTED_MODULE_5__.saveUserSettings)(
            updatedSettings,
          );

          (0,
          _electron_window_js__WEBPACK_IMPORTED_MODULE_9__.sendToMainWindow)(
            _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_8__
              .IPC_CHANNELS.SDE_STATUS_UPDATE,
            {
              text: `SDE (сборка ${buildNumber}) успешно установлен`,
            },
          );

          return saveRes.ok ? saveRes : { ok: true, data: updatedSettings };
        } finally {
          await (0, _OS_fileDelete_js__WEBPACK_IMPORTED_MODULE_3__.fileDelete)(
            tempZipPath,
          );
        }
      }

      /***/
    },

    /***/ './src/backEnd/modules/sdeLibraryBuilder.js' (
    /*!**************************************************!*\
  !*** ./src/backEnd/modules/sdeLibraryBuilder.js ***!
  \**************************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ checkSdeLibrariesValid: () =>
          /* binding */ checkSdeLibrariesValid,
        /* harmony export */ rebuildSdeLibraries: () =>
          /* binding */ rebuildSdeLibraries,
        /* harmony export */
      });
      /* harmony import */ var node_path__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:path */ 'node:path');
      /* harmony import */ var _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/OS/fileChecker.js */ './src/OS/fileChecker.js',
        );
      /* harmony import */ var _OS_fileCreate_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(/*! @/OS/fileCreate.js */ './src/OS/fileCreate.js');
      /* harmony import */ var _OS_fileReader_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(/*! @/OS/fileReader.js */ './src/OS/fileReader.js');
      /* harmony import */ var _backEnd_jsonValidator_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(
          /*! @/backEnd/jsonValidator.js */ './src/backEnd/jsonValidator.js',
        );
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_5__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/backEnd/modules/sdeLibraryBuilder.js

      const LIB_MANIFEST_FILE = 'sde-libs.json';

      /**
       * Проверяет наличие скомпилированных библиотек под указанный номер сборки SDE.
       *
       * @param {string} workDir - Рабочая папка (%AppData%\eveboost).
       * @param {number} expectedBuild - Ожидаемый номер сборки SDE.
       * @returns {Promise<boolean>} true, если библиотеки актуальны; иначе false.
       */
      async function checkSdeLibrariesValid(workDir, expectedBuild) {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_5__.isNonEmptyString)(
            workDir,
          ) ||
          expectedBuild <= 0
        ) {
          return false;
        }

        const manifestPath = node_path__WEBPACK_IMPORTED_MODULE_0__.join(
          workDir,
          LIB_MANIFEST_FILE,
        );
        if (
          !(await (0,
          _OS_fileChecker_js__WEBPACK_IMPORTED_MODULE_1__.fileChecker)(
            manifestPath,
          ))
        ) {
          return false;
        }

        const readRes = await (0,
        _OS_fileReader_js__WEBPACK_IMPORTED_MODULE_3__.fileReader)(
          manifestPath,
        );
        if (!readRes.ok) return false;

        const parsed = (0,
        _backEnd_jsonValidator_js__WEBPACK_IMPORTED_MODULE_4__.parseJsonObject)(
          readRes.data,
        );
        return parsed.ok && parsed.data.buildNumber === expectedBuild;
      }

      /**
       * Пересобирает библиотеки под указанный номер сборки статических данных.
       *
       * @param {string} workDir - Рабочая папка (%AppData%\eveboost).
       * @param {string} sdeDirPath - Путь к распакованной папке eve-online-static-data-...
       * @param {number} buildNumber - Номер сборки SDE.
       * @returns {Promise<{ ok: true, data: number } | { ok: false, error: string }>} Итог сборки.
       */
      async function rebuildSdeLibraries(workDir, sdeDirPath, buildNumber) {
        try {
          // Точка расширения для компиляции jsonl -> прикладных библиотек
          const manifestPath = node_path__WEBPACK_IMPORTED_MODULE_0__.join(
            workDir,
            LIB_MANIFEST_FILE,
          );
          const content = JSON.stringify(
            {
              buildNumber,
              sourceDir:
                node_path__WEBPACK_IMPORTED_MODULE_0__.basename(sdeDirPath),
              builtAt: new Date().toISOString(),
            },
            null,
            2,
          );

          const saved = await (0,
          _OS_fileCreate_js__WEBPACK_IMPORTED_MODULE_2__.fileCreate)(
            manifestPath,
            content,
          );
          if (!saved) {
            return {
              ok: false,
              error: 'Не удалось сохранить манифест библиотек SDE',
            };
          }

          return { ok: true, data: buildNumber };
        } catch (error) {
          console.error(
            '[sdeLibraryBuilder] Ошибка пересборки библиотек:',
            error,
          );
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Сбой сборки библиотек SDE',
          };
        }
      }

      /***/
    },

    /***/ './src/backEnd/modules/sdeSync.js' (
    /*!****************************************!*\
  !*** ./src/backEnd/modules/sdeSync.js ***!
  \****************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ syncStaticData: () => /* binding */ syncStaticData,
        /* harmony export */
      });
      /* harmony import */ var _OS_dirFinder_js__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! @/OS/dirFinder.js */ './src/OS/dirFinder.js');
      /* harmony import */ var _backEnd_modules_sdeChecker_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/backEnd/modules/sdeChecker.js */ './src/backEnd/modules/sdeChecker.js',
        );
      /* harmony import */ var _backEnd_modules_sdeDownloader_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/backEnd/modules/sdeDownloader.js */ './src/backEnd/modules/sdeDownloader.js',
        );
      /* harmony import */ var _backEnd_modules_sdeInstaller_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(
          /*! @/backEnd/modules/sdeInstaller.js */ './src/backEnd/modules/sdeInstaller.js',
        );
      /* harmony import */ var _backEnd_modules_sdeLibraryBuilder_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(
          /*! @/backEnd/modules/sdeLibraryBuilder.js */ './src/backEnd/modules/sdeLibraryBuilder.js',
        );
      /* harmony import */ var _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_5__ =
        __webpack_require__(
          /*! @/common/constants/esiConstants.js */ './src/common/constants/esiConstants.js',
        );
      /* harmony import */ var _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__ =
        __webpack_require__(
          /*! @/common/modules/appState.js */ './src/common/modules/appState.js',
        );
      /* harmony import */ var _electron_notification_js__WEBPACK_IMPORTED_MODULE_7__ =
        __webpack_require__(
          /*! @/electron/notification.js */ './src/electron/notification.js',
        );
      /* harmony import */ var _electron_window_js__WEBPACK_IMPORTED_MODULE_8__ =
        __webpack_require__(
          /*! @/electron/window.js */ './src/electron/window.js',
        );
      // ./src/backEnd/modules/sdeSync.js

      async function ensureLibrariesForLocalSde(workDir, sdeDir) {
        if (sdeDir.buildNumber <= 0) {
          (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setSdeIsAvailable)(
            true,
          );
          return;
        }
        const isValid = await (0,
        _backEnd_modules_sdeLibraryBuilder_js__WEBPACK_IMPORTED_MODULE_4__.checkSdeLibrariesValid)(
          workDir,
          sdeDir.buildNumber,
        );
        if (!isValid) {
          await (0,
          _backEnd_modules_sdeLibraryBuilder_js__WEBPACK_IMPORTED_MODULE_4__.rebuildSdeLibraries)(
            workDir,
            sdeDir.dirPath,
            sdeDir.buildNumber,
          );
        }
        (0,
        _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setSdeIsAvailable)(
          true,
        );
      }

      async function handleExistingSde(workDir, sdeDir, settings) {
        if (!settings.system.autoUpdate) {
          await ensureLibrariesForLocalSde(workDir, sdeDir);
          return { ok: true, data: settings };
        }

        const currentBuild =
          sdeDir.buildNumber || settings.sde?.buildNumber || 0;
        const checkRes = await (0,
        _backEnd_modules_sdeChecker_js__WEBPACK_IMPORTED_MODULE_1__.checkLatestSdeBuild)(
          {
            etag: settings.sde?.etag ?? '',
            buildNumber: currentBuild,
            timeoutMs: settings.system.esiTimeoutMs,
          },
        );

        if (!checkRes.ok) {
          (0,
          _electron_notification_js__WEBPACK_IMPORTED_MODULE_7__.showSystemNotification)(
            'eveboost — проверка SDE',
            'Сервер ESI недоступен. Работаем на локальных статических данных.',
          );
          await ensureLibrariesForLocalSde(workDir, sdeDir);
          return { ok: true, data: settings };
        }

        if (!checkRes.data.hasUpdate && currentBuild > 0) {
          await ensureLibrariesForLocalSde(workDir, sdeDir);
          return { ok: true, data: settings };
        }

        const downloadRes = await (0,
        _backEnd_modules_sdeDownloader_js__WEBPACK_IMPORTED_MODULE_2__.downloadSdeArchive)(
          {
            workDir,
            zipUrl: checkRes.data.zipUrl,
            countTryLoadZip: settings.system.countTryLoadZip,
            esiTimeoutMs: settings.system.esiTimeoutMs,
            isUpdate: true,
          },
        );

        if (!downloadRes.ok) {
          await ensureLibrariesForLocalSde(workDir, sdeDir);
          return { ok: true, data: settings };
        }

        const installRes = await (0,
        _backEnd_modules_sdeInstaller_js__WEBPACK_IMPORTED_MODULE_3__.installSdeRelease)(
          {
            workDir,
            tempZipPath: downloadRes.data,
            oldSdeDirPath: sdeDir.dirPath,
            buildNumber: checkRes.data.buildNumber,
            etag: checkRes.data.etag,
            settings,
          },
        );

        (0,
        _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setSdeIsAvailable)(
          true,
        );
        return installRes.ok ? installRes : { ok: true, data: settings };
      }

      async function handleMissingSde(workDir, settings) {
        const decision = await (0,
        _electron_window_js__WEBPACK_IMPORTED_MODULE_8__.openSdePromptAndWait)({
          mode: 'download',
          message:
            'Скачать и установить статические данные eve-online-static-data?',
        });

        if (decision !== 'accept') {
          (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setSdeIsAvailable)(
            false,
          );
          return { ok: true, data: settings };
        }

        const checkRes = await (0,
        _backEnd_modules_sdeChecker_js__WEBPACK_IMPORTED_MODULE_1__.checkLatestSdeBuild)(
          {
            timeoutMs: settings.system.esiTimeoutMs,
          },
        );
        const latestBuild = checkRes.ok ? checkRes.data.buildNumber : 0;
        const zipUrl = checkRes.ok
          ? checkRes.data.zipUrl
          : (0,
            _backEnd_modules_sdeChecker_js__WEBPACK_IMPORTED_MODULE_1__.buildSdeZipUrl)(
              latestBuild,
            );

        if (!checkRes.ok || !zipUrl) {
          (0,
          _electron_notification_js__WEBPACK_IMPORTED_MODULE_7__.showSystemNotification)(
            'eveboost — ошибка SDE',
            'Не удалось получить номер актуальной сборки SDE. Функции SDE отключены.',
          );
          (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setSdeIsAvailable)(
            false,
          );
          return { ok: true, data: settings };
        }

        const downloadRes = await (0,
        _backEnd_modules_sdeDownloader_js__WEBPACK_IMPORTED_MODULE_2__.downloadSdeArchive)(
          {
            workDir,
            zipUrl,
            countTryLoadZip: settings.system.countTryLoadZip,
            esiTimeoutMs: settings.system.esiTimeoutMs,
            isUpdate: false,
          },
        );

        if (!downloadRes.ok) {
          (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setSdeIsAvailable)(
            false,
          );
          return { ok: true, data: settings };
        }

        const installRes = await (0,
        _backEnd_modules_sdeInstaller_js__WEBPACK_IMPORTED_MODULE_3__.installSdeRelease)(
          {
            workDir,
            tempZipPath: downloadRes.data,
            oldSdeDirPath: null,
            buildNumber: latestBuild,
            etag: checkRes.data.etag,
            settings,
          },
        );

        (0,
        _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setSdeIsAvailable)(
          installRes.ok,
        );
        return installRes.ok ? installRes : { ok: true, data: settings };
      }

      /**
       * Выполняет 5-й шаг сценария запуска: проверку, загрузку и обновление SDE.
       *
       * @param {Record<string, any>} settings - Актуальные настройки пользователя.
       * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Итог.
       */
      async function syncStaticData(settings) {
        const workDir = (0,
        _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.getWorkDirPath)();
        const findRes = await (0,
        _OS_dirFinder_js__WEBPACK_IMPORTED_MODULE_0__.findSdeDirectory)(
          workDir,
          _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_5__
            .SDE_STORAGE.DIR_PREFIX,
          _common_constants_esiConstants_js__WEBPACK_IMPORTED_MODULE_5__
            .SDE_STORAGE.DIR_SUFFIX,
        );

        if (!findRes.ok) {
          (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_6__.setSdeIsAvailable)(
            false,
          );
          return { ok: false, error: findRes.error };
        }

        return findRes.data
          ? await handleExistingSde(workDir, findRes.data, settings)
          : await handleMissingSde(workDir, settings);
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

      function isPlainObject(value) {
        return (
          Boolean(value) && typeof value === 'object' && !Array.isArray(value)
        );
      }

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
       * @returns {{ ok: true, data: Record<string, any> } | { ok: false, error: string }} Результат.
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
        if (!schemaCheck.ok) return schemaCheck;

        if (
          !Number.isInteger(data.system.countTryLoadZip) ||
          data.system.countTryLoadZip < 0
        ) {
          return {
            ok: false,
            error: 'Поле system.countTryLoadZip должно быть целым числом >= 0',
          };
        }

        return { ok: true, data };
      }

      /***/
    },

    /***/ './src/backEnd/modules/ssoDiscovery.js' (
    /*!*********************************************!*\
  !*** ./src/backEnd/modules/ssoDiscovery.js ***!
  \*********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ discoverAndCompareCharacters: () =>
          /* binding */ discoverAndCompareCharacters,
        /* harmony export */
      });
      /* harmony import */ var _OS_charsFinder_js__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(
          /*! @/OS/charsFinder.js */ './src/OS/charsFinder.js',
        );
      /* harmony import */ var _backEnd_modules_getCharsName_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/backEnd/modules/getCharsName.js */ './src/backEnd/modules/getCharsName.js',
        );
      /* harmony import */ var _backEnd_modules_tokensStorage_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/backEnd/modules/tokensStorage.js */ './src/backEnd/modules/tokensStorage.js',
        );
      // ./src/backEnd/modules/ssoDiscovery.js

      /**
       * Проверяет tokens.json, находит персонажей на ПК, записывает новых с token: null
       * и возвращает список неавторизованных (!char.token).
       *
       * @param {string} [customPath=''] - Пользовательский путь к папке настроек или пустая строка.
       * @returns {Promise<{
       *   ok: true,
       *   data: {
       *     status: 'new_found' | 'all_authorized' | 'not_found',
       *     unauthorized: Array<{ charName: string, charId: number }>,
       *     allLocal: Array<{ charName: string, charId: number }>,
       *     searchPath: string,
       *   }
       * } | { ok: false, error: string }>}
       */
      async function discoverAndCompareCharacters(customPath = '') {
        const initRes = await (0,
        _backEnd_modules_tokensStorage_js__WEBPACK_IMPORTED_MODULE_2__.ensureTokensFile)();
        if (!initRes.ok) return initRes;

        const trimmedPath =
          typeof customPath === 'string' ? customPath.trim() : '';
        const searchPath =
          trimmedPath ||
          (await (0,
          _OS_charsFinder_js__WEBPACK_IMPORTED_MODULE_0__.detectDefaultEveSettingsPath)());

        const idsRes = await (0,
        _OS_charsFinder_js__WEBPACK_IMPORTED_MODULE_0__.findLocalCharacterIds)(
          searchPath,
        );
        if (!idsRes.ok) return idsRes;

        if (idsRes.data.length === 0) {
          return {
            ok: true,
            data: {
              status: 'not_found',
              unauthorized: [],
              allLocal: [],
              searchPath,
            },
          };
        }

        const namesRes = await (0,
        _backEnd_modules_getCharsName_js__WEBPACK_IMPORTED_MODULE_1__.getCharsName)(
          idsRes.data,
        );
        const allLocal = namesRes.ok
          ? namesRes.data
          : idsRes.data.map((charId) => ({ charName: `ID ${charId}`, charId }));

        const syncRes = await (0,
        _backEnd_modules_tokensStorage_js__WEBPACK_IMPORTED_MODULE_2__.syncDiscoveredCharacters)(
          allLocal,
        );
        if (!syncRes.ok) return syncRes;

        const localIds = new Set(allLocal.map((c) => c.charId));
        const unauthorized = syncRes.data
          .filter((entry) => localIds.has(entry.id) && !entry.token)
          .map((entry) => ({ charName: entry.name, charId: entry.id }));

        if (unauthorized.length > 0) {
          return {
            ok: true,
            data: { status: 'new_found', unauthorized, allLocal, searchPath },
          };
        }

        return {
          ok: true,
          data: {
            status: 'all_authorized',
            unauthorized: [],
            allLocal,
            searchPath,
          },
        };
      }

      /***/
    },

    /***/ './src/backEnd/modules/tokensStorage.js' (
    /*!**********************************************!*\
  !*** ./src/backEnd/modules/tokensStorage.js ***!
  \**********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ clearCharacterToken: () =>
          /* binding */ clearCharacterToken,
        /* harmony export */ decryptCharacterToken: () =>
          /* binding */ decryptCharacterToken,
        /* harmony export */ ensureTokensFile: () =>
          /* binding */ ensureTokensFile,
        /* harmony export */ saveCharacterTokens: () =>
          /* binding */ saveCharacterTokens,
        /* harmony export */ syncDiscoveredCharacters: () =>
          /* binding */ syncDiscoveredCharacters,
        /* harmony export */
      });
      /* harmony import */ var node_fs_promises__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! node:fs/promises */ 'node:fs/promises');
      /* harmony import */ var _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/common/modules/appState.js */ './src/common/modules/appState.js',
        );
      /* harmony import */ var _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/backEnd/modules/workspaceFiles.js */ './src/backEnd/modules/workspaceFiles.js',
        );
      /* harmony import */ var _electron_safeCrypto_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(
          /*! @/electron/safeCrypto.js */ './src/electron/safeCrypto.js',
        );
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/backEnd/modules/tokensStorage.js

      function getTokensFilePath() {
        const workDir = (0,
        _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_1__.getWorkDirPath)();
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_4__.isNonEmptyString)(
            workDir,
          )
        ) {
          return { ok: false, error: 'Рабочая директория не инициализирована' };
        }

        const { tokensPath } = (0,
        _backEnd_modules_workspaceFiles_js__WEBPACK_IMPORTED_MODULE_2__.resolveWorkspaceFilePaths)(
          workDir,
        );
        return { ok: true, data: tokensPath };
      }

      function isValidCharacterRecord(item) {
        return (
          Boolean(item) &&
          typeof item === 'object' &&
          !Array.isArray(item) &&
          Number.isInteger(item.id) &&
          item.id > 0 &&
          typeof item.name === 'string' &&
          (item.token === null || typeof item.token === 'object')
        );
      }

      function isValidTokensStructure(parsed) {
        return (
          Boolean(parsed) &&
          typeof parsed === 'object' &&
          !Array.isArray(parsed) &&
          Array.isArray(parsed.characters) &&
          parsed.characters.every(isValidCharacterRecord)
        );
      }

      async function writeTokensFile(filePath, characters) {
        const payload = { characters };
        await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.writeFile(
          filePath,
          `${JSON.stringify(payload, null, 2)}\n`,
          'utf8',
        );
      }

      /**
       * Гарантирует наличие валидного tokens.json рядом с settings.json.
       * Если файл отсутствует или повреждён — пересоздаёт с пустым массивом characters.
       *
       * @returns {Promise<{
       *   ok: true,
       *   data: Array<{ name: string, id: number, token: Record<string, any> | null }>
       * } | { ok: false, error: string }>}
       */
      async function ensureTokensFile() {
        const pathRes = getTokensFilePath();
        if (!pathRes.ok) return pathRes;

        try {
          const raw =
            await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.readFile(
              pathRes.data,
              'utf8',
            );
          const parsed = JSON.parse(raw);
          if (!isValidTokensStructure(parsed)) {
            throw new Error('Некорректная структура tokens.json');
          }
          return { ok: true, data: parsed.characters };
        } catch {
          try {
            await node_fs_promises__WEBPACK_IMPORTED_MODULE_0__.rm(
              pathRes.data,
              { force: true },
            );
            await writeTokensFile(pathRes.data, []);
            return { ok: true, data: [] };
          } catch (writeErr) {
            return {
              ok: false,
              error:
                writeErr instanceof Error
                  ? writeErr.message
                  : 'Ошибка создания tokens.json',
            };
          }
        }
      }

      /**
       * Синхронизирует найденных на ПК персонажей с tokens.json (новым ставит token: null).
       *
       * @param {Array<{ charName: string, charId: number }>} discovered - Найденные на ПК персонажи.
       * @returns {Promise<{
       *   ok: true,
       *   data: Array<{ name: string, id: number, token: Record<string, any> | null }>
       * } | { ok: false, error: string }>}
       */
      async function syncDiscoveredCharacters(discovered) {
        const pathRes = getTokensFilePath();
        if (!pathRes.ok) return pathRes;

        const currentRes = await ensureTokensFile();
        if (!currentRes.ok) return currentRes;

        const byId = new Map(currentRes.data.map((item) => [item.id, item]));
        let hasChanges = false;

        for (const char of discovered) {
          const existing = byId.get(char.charId);
          if (!existing) {
            byId.set(char.charId, {
              name: char.charName,
              id: char.charId,
              token: null,
            });
            hasChanges = true;
          } else if (existing.name !== char.charName) {
            existing.name = char.charName;
            hasChanges = true;
          }
        }

        const merged = [...byId.values()];
        if (hasChanges) {
          try {
            await writeTokensFile(pathRes.data, merged);
          } catch (error) {
            return {
              ok: false,
              error:
                error instanceof Error
                  ? error.message
                  : 'Ошибка записи tokens.json',
            };
          }
        }

        return { ok: true, data: merged };
      }

      /**
       * Сохраняет зашифрованные токены персонажа в tokens.json.
       *
       * @param {{ charId: number, charName: string, accessToken: string, refreshToken: string, expiresAt: number }} payload
       * @returns {Promise<{ ok: true } | { ok: false, error: string }>}
       */
      async function saveCharacterTokens(payload) {
        const pathRes = getTokensFilePath();
        if (!pathRes.ok) return pathRes;

        const currentRes = await ensureTokensFile();
        if (!currentRes.ok) return currentRes;

        const encAccess = (0,
        _electron_safeCrypto_js__WEBPACK_IMPORTED_MODULE_3__.encryptSecret)(
          payload.accessToken,
        );
        if (!encAccess.ok) return encAccess;

        const encRefresh = (0,
        _electron_safeCrypto_js__WEBPACK_IMPORTED_MODULE_3__.encryptSecret)(
          payload.refreshToken,
        );
        if (!encRefresh.ok) return encRefresh;

        const tokenData = {
          accessTokenEnc: encAccess.data,
          refreshTokenEnc: encRefresh.data,
          expiresAt: payload.expiresAt,
        };

        const list = [...currentRes.data];
        const idx = list.findIndex((item) => item.id === payload.charId);
        if (idx >= 0) {
          list[idx] = {
            name: payload.charName,
            id: payload.charId,
            token: tokenData,
          };
        } else {
          list.push({
            name: payload.charName,
            id: payload.charId,
            token: tokenData,
          });
        }

        try {
          await writeTokensFile(pathRes.data, list);
          return { ok: true };
        } catch (error) {
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Ошибка записи tokens.json',
          };
        }
      }

      /**
       * Сбрасывает токен персонажа в null (например, при отзыве invalid_grant).
       *
       * @param {number} charId - ID персонажа.
       * @returns {Promise<{ ok: true } | { ok: false, error: string }>}
       */
      async function clearCharacterToken(charId) {
        const pathRes = getTokensFilePath();
        if (!pathRes.ok) return pathRes;

        const currentRes = await ensureTokensFile();
        if (!currentRes.ok) return currentRes;

        const list = currentRes.data.map((item) =>
          item.id === charId ? { ...item, token: null } : item,
        );

        try {
          await writeTokensFile(pathRes.data, list);
          return { ok: true };
        } catch (error) {
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Ошибка обновления tokens.json',
          };
        }
      }

      /**
       * Расшифровывает объект token конкретного персонажа.
       *
       * @param {Record<string, any> | null} tokenObj - Поле token из записи персонажа.
       * @returns {{ ok: true, data: { accessToken: string, refreshToken: string } } | { ok: false, error: string }}
       */
      function decryptCharacterToken(tokenObj) {
        if (!tokenObj) {
          return { ok: false, error: 'Токен отсутствует (null)' };
        }
        const accessRes = (0,
        _electron_safeCrypto_js__WEBPACK_IMPORTED_MODULE_3__.decryptSecret)(
          tokenObj.accessTokenEnc,
        );
        if (!accessRes.ok) return accessRes;
        const refreshRes = (0,
        _electron_safeCrypto_js__WEBPACK_IMPORTED_MODULE_3__.decryptSecret)(
          tokenObj.refreshTokenEnc,
        );
        if (!refreshRes.ok) return refreshRes;
        return {
          ok: true,
          data: { accessToken: accessRes.data, refreshToken: refreshRes.data },
        };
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
       * Возвращает абсолютные пути к рабочим файлам приложения в заданной директории.
       *
       * @param {string} workDir - Абсолютный путь к рабочей директории.
       * @returns {{ appStatePath: string, pidsListPath: string, settingsPath: string, tokensPath: string }}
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
          tokensPath: node_path__WEBPACK_IMPORTED_MODULE_0__.join(
            workDir,
            _common_constants_appConstants_js__WEBPACK_IMPORTED_MODULE_1__
              .WORKSPACE_FILES.TOKENS,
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
        /* harmony export */ EVE_SETTINGS_PATHS: () =>
          /* binding */ EVE_SETTINGS_PATHS,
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
        TOKENS: 'tokens.json',
      });

      const TRAY_LABELS = Object.freeze({
        QUIT_APP: 'Завершить работу',
      });

      const WINDOW_CONFIG = Object.freeze({
        WIDTH: 900,
        HEIGHT: 650,
        SHOW_ON_CREATE: false,
      });
      const EVE_SETTINGS_PATHS = Object.freeze({
        LOCAL_APP_SUBDIRS: Object.freeze(['CCP', 'EVE']),
        TRANQUILITY_SUFFIX: '_tranquility',
        PROFILE_DIR_PREFIX: 'settings_',
        CORE_CHAR_FILE_REGEX: /^core_char_(\d+)\.dat$/i,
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
          autoSearchChars: true,
          countTryLoadZip: 3,
          esiTimeoutMs: 10000,
          duplicateExitDelayMs: 1500,
          eveFolderPath: '',
          eveSettingsPath: '',
        }),

        sde: Object.freeze({
          etag: '',
          buildNumber: 0,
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

    /***/ './src/common/constants/esiConstants.js' (
    /*!**********************************************!*\
  !*** ./src/common/constants/esiConstants.js ***!
  \**********************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ ESI_API: () => /* binding */ ESI_API,
        /* harmony export */ EVE_SSO_ENDPOINTS: () =>
          /* binding */ EVE_SSO_ENDPOINTS,
        /* harmony export */ SDE_ENDPOINTS: () => /* binding */ SDE_ENDPOINTS,
        /* harmony export */ SDE_HTTP: () => /* binding */ SDE_HTTP,
        /* harmony export */ SDE_STORAGE: () => /* binding */ SDE_STORAGE,
        /* harmony export */
      });
      // ./src/common/constants/esiConstants.js

      const SDE_HOST = ['sde', 'evetech', 'net'].join('.');
      const SDE_LATEST_PATH = '/tranquility/latest/';
      const STATIC_HOST = ['developers', 'eveonline', 'com'].join('.');
      const STATIC_ARCHIVE_PATH =
        '/static-data/tranquility/eve-online-static-data-';

      const SDE_ENDPOINTS = Object.freeze({
        HOST: SDE_HOST,
        LATEST_PATH: SDE_LATEST_PATH,
        LATEST_URL: `https://${SDE_HOST}${SDE_LATEST_PATH}`,
        STATIC_HOST,
        ZIP_URL_PREFIX: `https://${STATIC_HOST}${STATIC_ARCHIVE_PATH}`,
        ZIP_URL_SUFFIX: '-jsonl.zip',
      });

      const SDE_HTTP = Object.freeze({
        ACCEPT_HEADER: 'application/json',
        USER_AGENT: 'eveboost-sde-checker/1.0',
        STATUS_NOT_MODIFIED: 304,
      });

      const SDE_STORAGE = Object.freeze({
        DIR_PREFIX: 'eve-online-static-data-',
        DIR_SUFFIX: '-jsonl',
        TEMP_ZIP_NAME: 'eve-online-static-data-temp.zip',
        RETRY_DELAY_MS: 3000,
        DOWNLOAD_TIMEOUT_MULTIPLIER: 6,
      });

      const ESI_HOST = ['esi', 'evetech', 'net'].join('.');
      const SSO_HOST = ['login', 'eveonline', 'com'].join('.');

      const ESI_API = Object.freeze({
        HOST: ESI_HOST,
        NAMES_URL: `https://${ESI_HOST}/latest/universe/names/`,
        CHARACTER_CATEGORY: 'character',
        DEFAULT_TIMEOUT_MS: 10000,
      });

      const EVE_SSO_ENDPOINTS = Object.freeze({
        AUTHORIZE_URL: `https://${SSO_HOST}/v2/oauth/authorize/`,
        TOKEN_URL: `https://${SSO_HOST}/v2/oauth/token`,
        AUTH_TIMEOUT_MS: 180000,
        EXPIRY_BUFFER_SEC: 60,
      });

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
      const IPC_CHANNELS = Object.freeze({
        APP_QUIT: 'app:quit',
        APP_GET_ADMIN_STATUS: 'app:get-admin-status',
        SETTINGS_GET: 'settings:get',
        SETTINGS_SAVE: 'settings:save',
        SETTINGS_SELECT_EVE_PATH: 'settings:select-eve-path',
        SETTINGS_SELECT_EVE_SETTINGS_PATH: 'settings:select-eve-settings-path',
        SDE_GET_PROMPT: 'sde:get-prompt',
        SDE_SUBMIT_DECISION: 'sde:submit-decision',
        SDE_STATUS_UPDATE: 'sde:status-update',
        SSO_SCAN_CHARACTERS: 'sso:scan-characters',
        SSO_START_AUTH: 'sso:start-auth',
        SSO_GET_PROMPT: 'sso:get-prompt',
        SSO_SUBMIT_DECISION: 'sso:submit-decision',
        SSO_STATUS_UPDATE: 'sso:status-update',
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
        /* harmony export */ getSdeIsAvailable: () =>
          /* binding */ getSdeIsAvailable,
        /* harmony export */ getWorkDirPath: () => /* binding */ getWorkDirPath,
        /* harmony export */ setIsAdmin: () => /* binding */ setIsAdmin,
        /* harmony export */ setRuntimeState: () =>
          /* binding */ setRuntimeState,
        /* harmony export */ setSdeIsAvailable: () =>
          /* binding */ setSdeIsAvailable,
        /* harmony export */ setWorkDirPath: () => /* binding */ setWorkDirPath,
        /* harmony export */
      });
      // ./src/common/modules/appState.js

      let isAdmin = false;
      let workDirPath = '';
      let sdeIsAvailable = false;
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
       * Сохраняет флаг доступности статических данных SDE в памяти.
       *
       * @param {boolean} value - true, если SDE готовы к работе.
       */
      function setSdeIsAvailable(value) {
        sdeIsAvailable = Boolean(value);
      }

      /**
       * Возвращает статус доступности статических данных SDE.
       *
       * @returns {boolean} true, если SDE доступны.
       */
      function getSdeIsAvailable() {
        return sdeIsAvailable;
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
        /* harmony export */ setOnSsoAuthStart: () =>
          /* binding */ setOnSsoAuthStart,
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
      /* harmony import */ var _backEnd_modules_ssoDiscovery_js__WEBPACK_IMPORTED_MODULE_5__ =
        __webpack_require__(
          /*! @/backEnd/modules/ssoDiscovery.js */ './src/backEnd/modules/ssoDiscovery.js',
        );
      // ./src/electron/ipc.js

      /** @type {((settings: Record<string, any>) => void | Promise<void>) | null} */
      let settingsAppliedHandler = null;

      /** @type {((characters: Array<{ charName: string, charId: number }>) => Promise<any>) | null} */
      let ssoAuthStartHandler = null;

      /**
       * Регистрирует обработчик повторного применения настроек после сохранения из UI.
       *
       * @param {(settings: Record<string, any>) => void | Promise<void>} handler - Функция применения.
       */
      function setOnSettingsApplied(handler) {
        settingsAppliedHandler = handler;
      }

      /**
       * Регистрирует обработчик запуска OAuth2-авторизации из UI.
       *
       * @param {(characters: Array<{ charName: string, charId: number }>) => Promise<any>} handler - Функция запуска.
       */
      function setOnSsoAuthStart(handler) {
        ssoAuthStartHandler = handler;
      }

      /**
       * Регистрирует IPC-обработчики главного процесса.
       */
      function registerIpcHandlers() {
        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.APP_QUIT,
          () => electron__WEBPACK_IMPORTED_MODULE_0__.app.quit(),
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
              return { ok: false, error: error.message };
            }
          },
        );

        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.SSO_SCAN_CHARACTERS,
          async (_event, customPath) => {
            return await (0,
            _backEnd_modules_ssoDiscovery_js__WEBPACK_IMPORTED_MODULE_5__.discoverAndCompareCharacters)(
              customPath,
            );
          },
        );

        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.SSO_START_AUTH,
          async (_event, characters) => {
            if (!ssoAuthStartHandler) {
              return {
                ok: false,
                error: 'Модуль авторизации SSO ещё не инициализирован',
              };
            }
            return await ssoAuthStartHandler(
              Array.isArray(characters) ? characters : [],
            );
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
              return {
                ok: true,
                data: result.canceled ? null : (result.filePaths[0] ?? null),
              };
            } catch (error) {
              return { ok: false, error: error.message };
            }
          },
        );

        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.SETTINGS_SELECT_EVE_SETTINGS_PATH,
          async () => {
            try {
              const result =
                await electron__WEBPACK_IMPORTED_MODULE_0__.dialog.showOpenDialog(
                  {
                    title: 'Выберите папку настроек пользователя EVE Online',
                    properties: ['openDirectory'],
                  },
                );
              return {
                ok: true,
                data: result.canceled ? null : (result.filePaths[0] ?? null),
              };
            } catch (error) {
              return { ok: false, error: error.message };
            }
          },
        );

        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.SDE_GET_PROMPT,
          () => {
            return {
              ok: true,
              data: (0,
              _electron_window_js__WEBPACK_IMPORTED_MODULE_4__.getActiveSdePrompt)(),
            };
          },
        );

        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.SDE_SUBMIT_DECISION,
          (_event, decision) => {
            const normalized = decision === 'accept' ? 'accept' : 'deny';
            (0,
            _electron_window_js__WEBPACK_IMPORTED_MODULE_4__.resolvePendingSdePrompt)(
              normalized,
              normalized === 'deny',
            );
            return { ok: true, data: normalized };
          },
        );

        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.SSO_GET_PROMPT,
          () => {
            return {
              ok: true,
              data: (0,
              _electron_window_js__WEBPACK_IMPORTED_MODULE_4__.getActiveSsoPrompt)(),
            };
          },
        );

        electron__WEBPACK_IMPORTED_MODULE_0__.ipcMain.handle(
          _common_constants_ipcConstants_js__WEBPACK_IMPORTED_MODULE_1__
            .IPC_CHANNELS.SSO_SUBMIT_DECISION,
          (_event, decision) => {
            const normalized = decision === 'accept' ? 'accept' : 'deny';
            (0,
            _electron_window_js__WEBPACK_IMPORTED_MODULE_4__.resolvePendingSsoPrompt)(
              normalized,
            );
            return { ok: true, data: normalized };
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

    /***/ './src/electron/safeCrypto.js' (
    /*!************************************!*\
  !*** ./src/electron/safeCrypto.js ***!
  \************************************/
      __unused_webpack___webpack_module__,
      __webpack_exports__,
      __webpack_require__,
    ) {
      'use strict';
      __webpack_require__.r(__webpack_exports__);
      /* harmony export */ __webpack_require__.d(__webpack_exports__, {
        /* harmony export */ decryptSecret: () => /* binding */ decryptSecret,
        /* harmony export */ encryptSecret: () => /* binding */ encryptSecret,
        /* harmony export */
      });
      /* harmony import */ var electron__WEBPACK_IMPORTED_MODULE_0__ =
        __webpack_require__(/*! electron */ 'electron');
      /* harmony import */ var _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__ =
        __webpack_require__(
          /*! @/common/helpers.js */ './src/common/helpers.js',
        );
      // ./src/electron/safeCrypto.js

      /**
       * Шифрует строку средствами ОС (Electron safeStorage) и возвращает base64.
       *
       * @param {string} plainText - Исходный секрет (токен).
       * @returns {{ ok: true, data: string } | { ok: false, error: string }} Результат шифрования.
       */
      function encryptSecret(plainText) {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__.isNonEmptyString)(
            plainText,
          )
        ) {
          return { ok: false, error: 'Пустая строка для шифрования' };
        }

        try {
          if (
            !electron__WEBPACK_IMPORTED_MODULE_0__.safeStorage.isEncryptionAvailable()
          ) {
            return {
              ok: false,
              error: 'Шифрование ОС недоступно (safeStorage)',
            };
          }

          const encryptedBuffer =
            electron__WEBPACK_IMPORTED_MODULE_0__.safeStorage.encryptString(
              plainText,
            );
          return { ok: true, data: encryptedBuffer.toString('base64') };
        } catch (error) {
          console.error('[Electron:safeCrypto] Ошибка шифрования:', error);
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Ошибка шифрования токена',
          };
        }
      }

      /**
       * Расшифровывает base64-строку, зашифрованную через encryptSecret.
       *
       * @param {string} cipherBase64 - Зашифрованная строка в base64.
       * @returns {{ ok: true, data: string } | { ok: false, error: string }} Исходный текст.
       */
      function decryptSecret(cipherBase64) {
        if (
          !(0,
          _common_helpers_js__WEBPACK_IMPORTED_MODULE_1__.isNonEmptyString)(
            cipherBase64,
          )
        ) {
          return { ok: false, error: 'Пустой шифротекст' };
        }

        try {
          if (
            !electron__WEBPACK_IMPORTED_MODULE_0__.safeStorage.isEncryptionAvailable()
          ) {
            return {
              ok: false,
              error: 'Шифрование ОС недоступно (safeStorage)',
            };
          }

          const buffer = Buffer.from(cipherBase64, 'base64');
          const decrypted =
            electron__WEBPACK_IMPORTED_MODULE_0__.safeStorage.decryptString(
              buffer,
            );
          return { ok: true, data: decrypted };
        } catch (error) {
          console.error('[Electron:safeCrypto] Ошибка расшифровки:', error);
          return {
            ok: false,
            error:
              error instanceof Error
                ? error.message
                : 'Ошибка расшифровки токена',
          };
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
        /* harmony export */ closeMainWindow: () =>
          /* binding */ closeMainWindow,
        /* harmony export */ getActiveSdePrompt: () =>
          /* binding */ getActiveSdePrompt,
        /* harmony export */ getActiveSsoPrompt: () =>
          /* binding */ getActiveSsoPrompt,
        /* harmony export */ openMainWindow: () => /* binding */ openMainWindow,
        /* harmony export */ openSdePromptAndWait: () =>
          /* binding */ openSdePromptAndWait,
        /* harmony export */ openSettingsAndWait: () =>
          /* binding */ openSettingsAndWait,
        /* harmony export */ openSsoPromptAndWait: () =>
          /* binding */ openSsoPromptAndWait,
        /* harmony export */ resolvePendingSdePrompt: () =>
          /* binding */ resolvePendingSdePrompt,
        /* harmony export */ resolvePendingSettings: () =>
          /* binding */ resolvePendingSettings,
        /* harmony export */ resolvePendingSsoPrompt: () =>
          /* binding */ resolvePendingSsoPrompt,
        /* harmony export */ sendToMainWindow: () =>
          /* binding */ sendToMainWindow,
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

      /** @type {{ mode: 'download' | 'retry', message: string } | null} */
      let activeSdePrompt = null;

      /** @type {((decision: 'accept' | 'deny') => void) | null} */
      let pendingSdeResolver = null;

      /** @type {{ characters: Array<{ charName: string, charId: number }> } | null} */
      let activeSsoPrompt = null;

      /** @type {((decision: 'accept' | 'deny') => void) | null} */
      let pendingSsoResolver = null;

      /**
       * Завершает ожидание настройки при первом запуске и закрывает окно.
       *
       * @param {Record<string, any> | null} savedSettings - Сохранённые настройки или null.
       * @returns {boolean} true, если это было окно первого запуска.
       */
      function resolvePendingSettings(savedSettings) {
        if (!pendingSettingsResolver) return false;
        const resolve = pendingSettingsResolver;
        pendingSettingsResolver = null;
        resolve(savedSettings);
        if (mainWindow && !mainWindow.isDestroyed()) mainWindow.close();
        return true;
      }

      /**
       * Завершает ожидание выбора пользователя по SDE.
       *
       * @param {'accept' | 'deny'} decision - Выбор пользователя.
       * @param {boolean} [shouldClose=false] - Закрывать ли окно сразу.
       */
      function resolvePendingSdePrompt(decision, shouldClose = false) {
        activeSdePrompt = null;
        if (pendingSdeResolver) {
          const resolve = pendingSdeResolver;
          pendingSdeResolver = null;
          resolve(decision);
        }
        if (shouldClose && mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.close();
        }
      }

      /**
       * Завершает ожидание выбора пользователя по авторизации EVE SSO.
       *
       * @param {'accept' | 'deny'} decision - Выбор пользователя.
       * @param {boolean} [shouldClose=false] - Закрывать ли окно сразу.
       */
      function resolvePendingSsoPrompt(decision, shouldClose = false) {
        activeSsoPrompt = null;
        if (pendingSsoResolver) {
          const resolve = pendingSsoResolver;
          pendingSsoResolver = null;
          resolve(decision);
        }
        if (shouldClose && mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.close();
        }
      }

      /**
       * Возвращает текущий активный запрос SDE для формы.
       *
       * @returns {{ mode: 'download' | 'retry', message: string } | null} Данные запроса или null.
       */
      function getActiveSdePrompt() {
        return activeSdePrompt;
      }

      /**
       * Возвращает текущий активный запрос EVE SSO для формы.
       *
       * @returns {{ characters: Array<{ charName: string, charId: number }> } | null} Данные запроса или null.
       */
      function getActiveSsoPrompt() {
        return activeSsoPrompt;
      }

      /**
       * Отправляет статус прогресса в открытое окно.
       *
       * @param {string} channel - Имя IPC-канала.
       * @param {unknown} payload - Передаваемые данные.
       */
      function sendToMainWindow(channel, payload) {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send(channel, payload);
        }
      }

      /**
       * Закрывает главное окно настроек, если оно открыто.
       */
      function closeMainWindow() {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.close();
        }
      }

      /**
       * Открывает окно настроек и статусов или фокусирует уже существующее.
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
          mainWindow.once('ready-to-show', () => mainWindow?.show());
          mainWindow.on('closed', () => {
            mainWindow = null;
            resolvePendingSettings(null);
            resolvePendingSdePrompt('deny', false);
            resolvePendingSsoPrompt('deny', false);
          });
        } catch (error) {
          console.error('[Window] Ошибка при открытии окна:', error);
        }
      }

      /**
       * Переключает видимость окна (при закрытии через трей срабатывает closed -> deny).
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
       * @returns {Promise<Record<string, any> | null>} Сохранённые настройки или null.
       */
      function openSettingsAndWait() {
        return new Promise((resolve) => {
          pendingSettingsResolver = resolve;
          openMainWindow();
        });
      }

      /**
       * Открывает окно в режиме подтверждения/повтора SDE и ждёт выбора пользователя.
       *
       * @param {{ mode: 'download' | 'retry', message: string }} prompt - Параметры запроса.
       * @returns {Promise<'accept' | 'deny'>} Выбор пользователя (закрытие -> 'deny').
       */
      function openSdePromptAndWait(prompt) {
        return new Promise((resolve) => {
          activeSdePrompt = prompt;
          pendingSdeResolver = resolve;
          openMainWindow();
        });
      }

      /**
       * Открывает окно в режиме подтверждения авторизации EVE SSO и ждёт выбора пользователя.
       *
       * @param {{ characters: Array<{ charName: string, charId: number }> }} prompt - Найденные персонажи.
       * @returns {Promise<'accept' | 'deny'>} Выбор пользователя (закрытие -> 'deny').
       */
      function openSsoPromptAndWait(prompt) {
        return new Promise((resolve) => {
          activeSsoPrompt = prompt;
          pendingSsoResolver = resolve;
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
      /* harmony import */ var _backEnd_modules_sdeSync_js__WEBPACK_IMPORTED_MODULE_2__ =
        __webpack_require__(
          /*! @/backEnd/modules/sdeSync.js */ './src/backEnd/modules/sdeSync.js',
        );
      /* harmony import */ var _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_3__ =
        __webpack_require__(
          /*! @/common/modules/appState.js */ './src/common/modules/appState.js',
        );
      /* harmony import */ var _electron_ipc_js__WEBPACK_IMPORTED_MODULE_4__ =
        __webpack_require__(/*! @/electron/ipc.js */ './src/electron/ipc.js');
      // ./src/prepare.js

      /**
       * Применяет конфигурацию настроек ко всем модулям программы.
       *
       * @param {Record<string, any>} settings - Валидный объект настроек.
       */
      async function applyUserSettings(settings) {
        console.info('[prepare] Применены настройки пользователя:', {
          system: settings.system,
          sde: settings.sde,
          sdeIsAvailable: (0,
          _common_modules_appState_js__WEBPACK_IMPORTED_MODULE_3__.getSdeIsAvailable)(),
        });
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

          // 3. Проверка актуальности статических данных (SDE)
          const sdeResult = await (0,
          _backEnd_modules_sdeSync_js__WEBPACK_IMPORTED_MODULE_2__.syncStaticData)(
            settingsResult.data,
          );
          const activeSettings = sdeResult.ok
            ? sdeResult.data
            : settingsResult.data;

          // 4. Применение актуальных настроек и подписка на их обновление из окна настроек
          await applyUserSettings(activeSettings);
          (0,
          _electron_ipc_js__WEBPACK_IMPORTED_MODULE_4__.setOnSettingsApplied)(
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

      // 3. Основной процесс: поднимаем инфраструктуру Electron до любых окон
      await electron__WEBPACK_IMPORTED_MODULE_0__.app.whenReady();

      // Не завершаем программу при закрытии index.html — оставляем работать в трее
      electron__WEBPACK_IMPORTED_MODULE_0__.app.on(
        'window-all-closed',
        (event) => {
          event?.preventDefault?.();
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
    }

    bootstrap();
  })();

  module.exports = __webpack_exports__;
  /******/
})();
//# sourceMappingURL=index.cjs.map
