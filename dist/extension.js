"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/shell-quote/quote.js
var require_quote = __commonJS({
  "node_modules/shell-quote/quote.js"(exports2, module2) {
    "use strict";
    module2.exports = function quote(xs) {
      return xs.map(function(s) {
        if (s === "") {
          return "''";
        }
        if (s && typeof s === "object") {
          return s.op.replace(/(.)/g, "\\$1");
        }
        if (/["\s\\]/.test(s) && !/'/.test(s)) {
          return "'" + s.replace(/(['])/g, "\\$1") + "'";
        }
        if (/["'\s]/.test(s)) {
          return '"' + s.replace(/(["\\$`!])/g, "\\$1") + '"';
        }
        return String(s).replace(/([A-Za-z]:)?([#!"$&'()*,:;<=>?@[\\\]^`{|}])/g, "$1\\$2");
      }).join(" ");
    };
  }
});

// node_modules/shell-quote/parse.js
var require_parse = __commonJS({
  "node_modules/shell-quote/parse.js"(exports2, module2) {
    "use strict";
    var CONTROL = "(?:" + [
      "\\|\\|",
      "\\&\\&",
      ";;",
      "\\|\\&",
      "\\<\\(",
      "\\<\\<\\<",
      ">>",
      ">\\&",
      "<\\&",
      "[&;()|<>]"
    ].join("|") + ")";
    var controlRE = new RegExp("^" + CONTROL + "$");
    var META = "|&;()<> \\t";
    var SINGLE_QUOTE = '"((\\\\"|[^"])*?)"';
    var DOUBLE_QUOTE = "'((\\\\'|[^'])*?)'";
    var hash = /^#$/;
    var SQ = "'";
    var DQ = '"';
    var DS = "$";
    var TOKEN = "";
    var mult = 4294967296;
    for (i = 0; i < 4; i++) {
      TOKEN += (mult * Math.random()).toString(16);
    }
    var i;
    var startsWithToken = new RegExp("^" + TOKEN);
    function matchAll(s, r) {
      var origIndex = r.lastIndex;
      var matches = [];
      var matchObj;
      while (matchObj = r.exec(s)) {
        matches.push(matchObj);
        if (r.lastIndex === matchObj.index) {
          r.lastIndex += 1;
        }
      }
      r.lastIndex = origIndex;
      return matches;
    }
    function getVar(env, pre, key) {
      var r = typeof env === "function" ? env(key) : env[key];
      if (typeof r === "undefined" && key != "") {
        r = "";
      } else if (typeof r === "undefined") {
        r = "$";
      }
      if (typeof r === "object") {
        return pre + TOKEN + JSON.stringify(r) + TOKEN;
      }
      return pre + r;
    }
    function parseInternal(string, env, opts) {
      if (!opts) {
        opts = {};
      }
      var BS = opts.escape || "\\";
      var BAREWORD = "(\\" + BS + `['"` + META + `]|[^\\s'"` + META + "])+";
      var chunker = new RegExp([
        "(" + CONTROL + ")",
        // control chars
        "(" + BAREWORD + "|" + SINGLE_QUOTE + "|" + DOUBLE_QUOTE + ")+"
      ].join("|"), "g");
      var matches = matchAll(string, chunker);
      if (matches.length === 0) {
        return [];
      }
      if (!env) {
        env = {};
      }
      var commented = false;
      return matches.map(function(match) {
        var s = match[0];
        if (!s || commented) {
          return void 0;
        }
        if (controlRE.test(s)) {
          return { op: s };
        }
        var quote = false;
        var esc = false;
        var out = "";
        var isGlob = false;
        var i2;
        function parseEnvVar() {
          i2 += 1;
          var varend;
          var varname;
          var char = s.charAt(i2);
          if (char === "{") {
            i2 += 1;
            if (s.charAt(i2) === "}") {
              throw new Error("Bad substitution: " + s.slice(i2 - 2, i2 + 1));
            }
            varend = s.indexOf("}", i2);
            if (varend < 0) {
              throw new Error("Bad substitution: " + s.slice(i2));
            }
            varname = s.slice(i2, varend);
            i2 = varend;
          } else if (/[*@#?$!_-]/.test(char)) {
            varname = char;
            i2 += 1;
          } else {
            var slicedFromI = s.slice(i2);
            varend = slicedFromI.match(/[^\w\d_]/);
            if (!varend) {
              varname = slicedFromI;
              i2 = s.length;
            } else {
              varname = slicedFromI.slice(0, varend.index);
              i2 += varend.index - 1;
            }
          }
          return getVar(env, "", varname);
        }
        for (i2 = 0; i2 < s.length; i2++) {
          var c = s.charAt(i2);
          isGlob = isGlob || !quote && (c === "*" || c === "?");
          if (esc) {
            out += c;
            esc = false;
          } else if (quote) {
            if (c === quote) {
              quote = false;
            } else if (quote == SQ) {
              out += c;
            } else {
              if (c === BS) {
                i2 += 1;
                c = s.charAt(i2);
                if (c === DQ || c === BS || c === DS) {
                  out += c;
                } else {
                  out += BS + c;
                }
              } else if (c === DS) {
                out += parseEnvVar();
              } else {
                out += c;
              }
            }
          } else if (c === DQ || c === SQ) {
            quote = c;
          } else if (controlRE.test(c)) {
            return { op: s };
          } else if (hash.test(c)) {
            commented = true;
            var commentObj = { comment: string.slice(match.index + i2 + 1) };
            if (out.length) {
              return [out, commentObj];
            }
            return [commentObj];
          } else if (c === BS) {
            esc = true;
          } else if (c === DS) {
            out += parseEnvVar();
          } else {
            out += c;
          }
        }
        if (isGlob) {
          return { op: "glob", pattern: out };
        }
        return out;
      }).reduce(function(prev, arg) {
        return typeof arg === "undefined" ? prev : prev.concat(arg);
      }, []);
    }
    module2.exports = function parse(s, env, opts) {
      var mapped = parseInternal(s, env, opts);
      if (typeof env !== "function") {
        return mapped;
      }
      return mapped.reduce(function(acc, s2) {
        if (typeof s2 === "object") {
          return acc.concat(s2);
        }
        var xs = s2.split(RegExp("(" + TOKEN + ".*?" + TOKEN + ")", "g"));
        if (xs.length === 1) {
          return acc.concat(xs[0]);
        }
        return acc.concat(xs.filter(Boolean).map(function(x) {
          if (startsWithToken.test(x)) {
            return JSON.parse(x.split(TOKEN)[1]);
          }
          return x;
        }));
      }, []);
    };
  }
});

// node_modules/shell-quote/index.js
var require_shell_quote = __commonJS({
  "node_modules/shell-quote/index.js"(exports2) {
    "use strict";
    exports2.quote = require_quote();
    exports2.parse = require_parse();
  }
});

// node_modules/find-exec/index.js
var require_find_exec = __commonJS({
  "node_modules/find-exec/index.js"(exports2, module2) {
    var exec = require("child_process").execSync;
    var platform = require("os").platform();
    var quote = require_shell_quote().quote;
    module2.exports = function() {
      var commands2 = Array.isArray(arguments[0]) ? arguments[0] : Array.prototype.slice.apply(arguments);
      var command = null;
      commands2.some(function(c) {
        if (isExec(findCommand(c))) {
          command = c;
          return true;
        }
      });
      return command;
    };
    function isExec(command) {
      try {
        exec(quote(command.split(" ")), { stdio: "ignore" });
        return true;
      } catch (_e) {
        return false;
      }
    }
    function findCommand(command) {
      if (/^win/.test(platform)) {
        return "where " + command;
      } else {
        return "command -v " + command;
      }
    }
  }
});

// node_modules/play-sound/index.js
var require_play_sound = __commonJS({
  "node_modules/play-sound/index.js"(exports2, module2) {
    var fs2 = require("fs");
    var findExec = require_find_exec();
    var spawn = require("child_process").spawn;
    var players = [
      "mplayer",
      "afplay",
      "mpg123",
      "mpg321",
      "play",
      "omxplayer",
      "aplay",
      "cmdmp3",
      "cvlc",
      "powershell"
    ];
    function Play(opts) {
      opts = opts || {};
      this.players = opts.players || players;
      this.player = opts.player || findExec(this.players);
      this.urlRegex = /^(https?|ftp):\/\/[^\s\/$.?#].[^\s]*$/i;
      this.play = function(what, options, next) {
        next = next || function() {
        };
        next = typeof options === "function" ? options : next;
        options = typeof options === "object" ? options : {};
        options.stdio = "ignore";
        var isURL = this.player == "mplayer" && this.urlRegex.test(what);
        if (!what) return next(new Error("No audio file specified"));
        if (!this.player) {
          return next(new Error("Couldn't find a suitable audio player"));
        }
        var args = Array.isArray(options[this.player]) ? options[this.player].concat(what) : [what];
        var process = spawn(this.player, args, options);
        if (!process) {
          next(new Error("Unable to spawn process with " + this.player));
          return null;
        }
        process.on("close", function(err) {
          next(err && !err.killed ? err : null);
        });
        return process;
      };
      this.test = function(next) {
        this.play("./assets/test.mp3", next);
      };
    }
    module2.exports = function(opts) {
      return new Play(opts);
    };
  }
});

// src/extension.ts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate,
  deactivate: () => deactivate
});
module.exports = __toCommonJS(extension_exports);
var vscode = __toESM(require("vscode"));
var path = __toESM(require("path"));
var fs = __toESM(require("fs"));
var playSound = require_play_sound()({});
var currentAudioProcess = null;
function activate(context) {
  const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusBarItem.text = "$(play) Select OST";
  statusBarItem.tooltip = "Click to select or stop the music";
  statusBarItem.command = "ost.showMenu";
  statusBarItem.show();
  let menuCommand = vscode.commands.registerCommand("ost.showMenu", async () => {
    const options = [
      "\u{1F6D1} Stop Music",
      "\u{1F4C2} Browse Local Files...",
      "\u{1F517} Enter Path Manually"
    ];
    const choice = await vscode.window.showQuickPick(options, {
      placeHolder: "Select where you want to play the music from..."
    });
    if (!choice) return;
    if (choice === "\u{1F6D1} Stop Music") {
      stopAudio();
      return;
    }
    if (choice === "\u{1F4C2} Browse Local Files...") {
      const fileUri = await vscode.window.showOpenDialog({
        canSelectMany: false,
        openLabel: "Play This Song",
        filters: {
          "Audio Files": ["mp3", "wav", "ogg"]
          // Only show audio files
        }
      });
      if (fileUri && fileUri[0]) {
        const filePath = fileUri[0].fsPath;
        const fileName = path.basename(filePath);
        playAudio(filePath, fileName);
      }
    }
    if (choice === "\u{1F517} Enter Path Manually") {
      const inputPath = await vscode.window.showInputBox({
        prompt: "Enter the full path of the audio file (e.g., D:/Music/epic.mp3)",
        placeHolder: "C:/Users/Name/Downloads/song.mp3"
      });
      if (inputPath) {
        if (fs.existsSync(inputPath)) {
          const fileName = path.basename(inputPath);
          playAudio(inputPath, fileName);
        } else {
          vscode.window.showErrorMessage("Oops, no file found at that path!");
        }
      }
    }
  });
  context.subscriptions.push(menuCommand, statusBarItem);
}
function playAudio(filePath, fileName) {
  stopAudio();
  vscode.window.showInformationMessage(`\u{1F3B5} Now Playing: ${fileName}`);
  currentAudioProcess = playSound.play(filePath, (err) => {
    if (err && !err.killed) {
      console.error("Error:", err);
      vscode.window.showErrorMessage("Failed to play audio. Make sure the file is valid and not corrupted.");
    }
  });
}
function stopAudio() {
  if (currentAudioProcess) {
    currentAudioProcess.kill();
    currentAudioProcess = null;
    vscode.window.showInformationMessage("\u{1F6D1} Music stopped.");
  }
}
function deactivate() {
  stopAudio();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
//# sourceMappingURL=extension.js.map
