import { escapeHtml } from './text.js'

const registry = new Map()
const WORD = /[A-Za-z_$][A-Za-z0-9_$]*/y

export function defineLanguage(names, def) {
  const compiled = {
    rules: def.rules.map(rule => ({ type: rule.type, re: new RegExp(rule.re.source, 'y') })),
    keywords: new Set(def.keywords ?? []),
    types: new Set(def.types ?? []),
    builtins: new Set(def.builtins ?? [])
  }
  for (const name of names) registry.set(name, compiled)
}

export function supportsLanguage(name) {
  return registry.has(name)
}

export function highlight(code, lang) {
  const def = registry.get(lang)
  if (!def) return escapeHtml(code)
  let html = ''
  let plain = ''
  let pos = 0
  const flush = () => {
    if (plain) {
      html += escapeHtml(plain)
      plain = ''
    }
  }
  scan: while (pos < code.length) {
    for (const { type, re } of def.rules) {
      re.lastIndex = pos
      const hit = re.exec(code)
      if (hit && hit[0]) {
        flush()
        html += `<span class="tok-${type}">${escapeHtml(hit[0])}</span>`
        pos = re.lastIndex
        continue scan
      }
    }
    WORD.lastIndex = pos
    const word = WORD.exec(code)
    if (word) {
      const name = word[0]
      const calls = /^\s*\(/.test(code.slice(WORD.lastIndex))
      const type = def.keywords.has(name) ? 'kw'
        : def.types.has(name) ? 'type'
        : def.builtins.has(name) ? 'builtin'
        : calls ? 'fn'
        : null
      if (type) {
        flush()
        html += `<span class="tok-${type}">${escapeHtml(name)}</span>`
      } else {
        plain += name
      }
      pos = WORD.lastIndex
      continue
    }
    plain += code[pos]
    pos += 1
  }
  flush()
  return html
}

defineLanguage(['python', 'py'], {
  rules: [
    { type: 'comment', re: /#[^\n]*/ },
    { type: 'str', re: /[rRbBuUfF]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?''')/ },
    { type: 'str', re: /[rRbBuUfF]{0,2}(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/ },
    { type: 'num', re: /\b(?:0[xXoObB][0-9a-fA-F_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?[jJ]?)/ },
    { type: 'meta', re: /@[A-Za-z_][\w.]*/ }
  ],
  keywords: ['and', 'as', 'assert', 'async', 'await', 'break', 'case', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'match', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield', 'True', 'False', 'None'],
  builtins: ['print', 'len', 'range', 'input', 'open', 'type', 'int', 'float', 'str', 'bool', 'list', 'dict', 'set', 'tuple', 'enumerate', 'zip', 'map', 'filter', 'sorted', 'reversed', 'sum', 'min', 'max', 'abs', 'round', 'isinstance', 'issubclass', 'super', 'self', 'cls', 'repr', 'hash', 'iter', 'next', 'getattr', 'setattr', 'hasattr', 'any', 'all', 'vars', 'dir']
})

defineLanguage(['javascript', 'js'], {
  rules: [
    { type: 'comment', re: /\/\/[^\n]*/ },
    { type: 'comment', re: /\/\*[\s\S]*?\*\// },
    { type: 'str', re: /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/ },
    { type: 'num', re: /\b(?:0[xXbBoO][0-9a-fA-F_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?n?)/ }
  ],
  keywords: ['async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do', 'else', 'export', 'extends', 'finally', 'for', 'from', 'function', 'get', 'if', 'import', 'in', 'instanceof', 'let', 'new', 'of', 'return', 'set', 'static', 'super', 'switch', 'this', 'throw', 'try', 'typeof', 'var', 'void', 'while', 'with', 'yield', 'null', 'undefined', 'true', 'false', 'NaN', 'Infinity'],
  builtins: ['console', 'Math', 'JSON', 'Object', 'Array', 'String', 'Number', 'Boolean', 'Symbol', 'BigInt', 'Promise', 'Map', 'Set', 'WeakMap', 'WeakSet', 'Date', 'RegExp', 'Error', 'TypeError', 'RangeError', 'SyntaxError', 'document', 'window', 'navigator', 'localStorage', 'sessionStorage', 'fetch', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'queueMicrotask', 'structuredClone', 'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'alert', 'prompt', 'globalThis']
})

defineLanguage(['c'], {
  rules: [
    { type: 'meta', re: /#\s*\w+(?:[ \t]+<[^>\n]*>)?/ },
    { type: 'comment', re: /\/\/[^\n]*/ },
    { type: 'comment', re: /\/\*[\s\S]*?\*\// },
    { type: 'str', re: /"(?:\\.|[^"\\\n])*"/ },
    { type: 'str', re: /'(?:\\.|[^'\\\n])+'/ },
    { type: 'num', re: /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)[uUlLfF]{0,3}/ }
  ],
  keywords: ['break', 'case', 'continue', 'default', 'do', 'else', 'enum', 'extern', 'for', 'goto', 'if', 'inline', 'register', 'restrict', 'return', 'sizeof', 'static', 'struct', 'switch', 'typedef', 'union', 'volatile', 'while', 'const', 'signed', 'unsigned', 'NULL', 'true', 'false'],
  types: ['int', 'char', 'long', 'short', 'float', 'double', 'void', 'bool', 'size_t', 'ssize_t', 'FILE', 'int8_t', 'int16_t', 'int32_t', 'int64_t', 'uint8_t', 'uint16_t', 'uint32_t', 'uint64_t'],
  builtins: ['printf', 'scanf', 'fprintf', 'sprintf', 'snprintf', 'fscanf', 'sscanf', 'puts', 'putchar', 'getchar', 'fgets', 'fputs', 'malloc', 'calloc', 'realloc', 'free', 'strlen', 'strcpy', 'strncpy', 'strcat', 'strncat', 'strcmp', 'strncmp', 'strchr', 'strstr', 'memcpy', 'memmove', 'memset', 'fopen', 'fclose', 'fread', 'fwrite', 'fseek', 'ftell', 'exit', 'abort', 'assert', 'rand', 'srand', 'atoi', 'atof']
})

defineLanguage(['bash', 'sh', 'shell', 'console'], {
  rules: [
    { type: 'str', re: /"(?:\\.|[^"\\])*"|'[^']*'/ },
    { type: 'comment', re: /#[^\n]*/ },
    { type: 'meta', re: /\$\{[^}\n]*\}|\$\w+|\$\(/ }
  ],
  keywords: ['if', 'then', 'elif', 'else', 'fi', 'for', 'in', 'do', 'done', 'while', 'until', 'case', 'esac', 'function', 'local', 'return', 'export', 'set', 'shift', 'source'],
  builtins: ['echo', 'printf', 'cd', 'ls', 'mkdir', 'rm', 'cp', 'mv', 'cat', 'grep', 'sed', 'awk', 'curl', 'chmod', 'read', 'test', 'exit', 'git', 'python', 'python3', 'node', 'npm', 'npx', 'pip', 'pip3', 'gcc', 'cc', 'make', 'sudo', 'apt', 'brew', 'winget']
})

defineLanguage(['json'], {
  rules: [
    { type: 'str', re: /"(?:\\.|[^"\\])*"/ },
    { type: 'num', re: /-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/ }
  ],
  keywords: ['true', 'false', 'null']
})
