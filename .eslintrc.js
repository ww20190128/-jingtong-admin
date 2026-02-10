module.exports = {
    root: true,
    env: {
      es6: true,
      browser: true,
      node: true,
      commonjs: true,
      amd: true
    },
    extends: ['plugin:vue/essential', '@vue/standard'],
    parserOptions: {
      ecmaVersion: 12,
      sourceType: 'module',
      parser: 'babel-eslint'
    },
    plugins: ['vue', 'prettier'],
    // add your custom rules here
    //it is base on https://github.com/vuejs/eslint-config-vue
    'rules': {
      'no-console': process.env.NODE_ENV === 'production' ? 'error' : 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
      'vue/require-v-for-key': 'off',
      'vue/require-prop-types': 'off',
    }
  }