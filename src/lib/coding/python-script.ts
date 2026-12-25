/** Builds the Python driver script that runs learner code against the challenge tests. */

export function buildPythonScript(
  code: string,
  functionName: string,
  tests: { args: unknown[] }[],
): string {
  const testsJson = JSON.stringify(tests.map((test) => test.args))
  const lines = [
    'import json',
    `_code = ${JSON.stringify(code)}`,
    `_tests = json.loads(${JSON.stringify(testsJson)})`,
    '_namespace = {}',
    '_result = {}',
    'try:',
    '    exec(_code, _namespace)',
    'except Exception as _error:',
    '    _result = {"setupError": str(_error)}',
    'else:',
    `    _function = _namespace.get(${JSON.stringify(functionName)})`,
    '    if not callable(_function):',
    '        _result = {"missingFunction": True}',
    '    else:',
    '        _outcomes = []',
    '        for _args in _tests:',
    '            try:',
    '                _value = _function(*_args)',
    '                _outcomes.append({"value": json.loads(json.dumps(_value))})',
    '            except Exception as _error:',
    '                _outcomes.append({"error": str(_error)})',
    '        _result = {"results": _outcomes}',
    'json.dumps(_result)',
  ]
  return lines.join('\n')
}
