module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      // Resolve the `@shared/*` TypeScript path alias for Metro.
      [
        "module-resolver",
        {
          root: ["./"],
          alias: {
            "@shared": "../shared/src",
          },
          extensions: [".ts", ".tsx", ".js", ".jsx", ".json"],
        },
      ],
    ],
  };
};
