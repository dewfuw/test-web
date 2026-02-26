const inputCode = document.getElementById('inputCode');
const outputCode = document.getElementById('outputCode');
const codeType = document.getElementById('codeType');
const indentSize = document.getElementById('indentSize');
const formatBtn = document.getElementById('formatBtn');
const copyBtn = document.getElementById('copyBtn');
const statusEl = document.getElementById('status');

const beautifiers = {
  javascript: window.js_beautify,
  html: window.html_beautify,
  css: window.css_beautify,
};

function detectType(code) {
  const trimmed = code.trim();
  if (!trimmed) return 'javascript';

  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    return 'json';
  }

  if (/^\s*</.test(trimmed) && /<\/?[a-z][\s\S]*>/i.test(trimmed)) {
    return 'html';
  }

  if (/^[^{]*\{[\s\S]*:[\s\S]*;[\s\S]*}/.test(trimmed)) {
    return 'css';
  }

  return 'javascript';
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? '#fda4af' : '#a7b4d8';
}

function formatCode() {
  const source = inputCode.value;
  if (!source.trim()) {
    setStatus('Add some code to format.');
    outputCode.value = '';
    return;
  }

  const size = Number(indentSize.value) || 2;
  const selectedType = codeType.value === 'auto' ? detectType(source) : codeType.value;

  try {
    if (selectedType === 'json') {
      const parsed = JSON.parse(source);
      outputCode.value = JSON.stringify(parsed, null, size);
      setStatus('Formatted as JSON.');
      return;
    }

    const formatter = beautifiers[selectedType] || beautifiers.javascript;
    outputCode.value = formatter(source, {
      indent_size: size,
      preserve_newlines: true,
      max_preserve_newlines: 2,
      end_with_newline: true,
      wrap_line_length: 120,
    });
    setStatus(`Formatted as ${selectedType.toUpperCase()}.`);
  } catch (error) {
    outputCode.value = '';
    setStatus(`Could not format code: ${error.message}`, true);
  }
}

async function copyOutput() {
  if (!outputCode.value.trim()) {
    setStatus('No formatted output available to copy.');
    return;
  }

  try {
    await navigator.clipboard.writeText(outputCode.value);
    setStatus('Formatted output copied.');
  } catch {
    outputCode.select();
    document.execCommand('copy');
    setStatus('Formatted output copied.');
  }
}

formatBtn.addEventListener('click', formatCode);
copyBtn.addEventListener('click', copyOutput);

inputCode.value = `function hello(name){console.log(  'Hi '+ name )}\nhello('World')`;
formatCode();
