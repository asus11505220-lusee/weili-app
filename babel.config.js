module.exports = function (api) {
  const isProduction = api.env('production');
  api.cache(() => (isProduction ? 'production' : 'development'));

  return {
    presets: ['babel-preset-expo'],
    plugins: isProduction ? ['transform-remove-console'] : [],
  };
};
