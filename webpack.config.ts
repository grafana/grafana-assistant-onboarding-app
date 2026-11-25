import CopyWebpackPlugin from 'copy-webpack-plugin';
import path from 'node:path';
import TerserPlugin from 'terser-webpack-plugin';
import webpack, { type Configuration } from 'webpack';
import VirtualModulesPlugin from 'webpack-virtual-modules';

import pluginJson from './src/plugin.json';
import packageJson from './package.json';

const today = new Date().toISOString().substring(0, 10);

const replaceTemplateVariables = (content: Buffer) =>
  content
    .toString()
    .replace(/%VERSION%/g, packageJson.version)
    .replace(/%TODAY%/g, today);

type Env = {
  [key: string]: true | string | Env;
};

const virtualPublicPath = new VirtualModulesPlugin({
  'node_modules/grafana-public-path.js': `
import amdMetaModule from 'amd-module';

__webpack_public_path__ =
  amdMetaModule && amdMetaModule.uri
    ? amdMetaModule.uri.slice(0, amdMetaModule.uri.lastIndexOf('/') + 1)
    : 'public/plugins/${pluginJson.id}/';
`,
});

const config = async (env: Env): Promise<Configuration> => {
  const isProduction = Boolean(env.production);

  return {
    context: path.resolve(process.cwd(), 'src'),
    devtool: isProduction ? false : 'eval-source-map',
    entry: {
      module: path.resolve(process.cwd(), 'src/module.tsx'),
    },
    externals: [
      { 'amd-module': 'module' },
      'lodash',
      'jquery',
      'moment',
      'react',
      'react-dom',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'rxjs',
      /^@grafana\/ui/i,
      /^@grafana\/runtime/i,
      /^@grafana\/data/i,
      ({ request }, callback) => {
        const prefix = 'grafana/';
        if (request?.startsWith(prefix)) {
          return callback(undefined, request.substring(prefix.length));
        }

        callback();
      },
    ],
    mode: isProduction ? 'production' : 'development',
    module: {
      rules: [
        {
          test: /src\/(?:.*\/)?module\.tsx?$/,
          use: [
            {
              loader: 'imports-loader',
              options: {
                imports: 'side-effects grafana-public-path',
              },
            },
          ],
        },
        {
          exclude: /(node_modules)/,
          test: /\.[tj]sx?$/,
          use: {
            loader: 'swc-loader',
            options: {
              jsc: {
                baseUrl: path.resolve(process.cwd(), 'src'),
                target: 'es2015',
                parser: {
                  syntax: 'typescript',
                  tsx: true,
                  dynamicImport: true,
                },
                transform: {
                  react: {
                    runtime: 'automatic',
                    // Grafana provides the production JSX runtime, including in plugin development.
                    development: false,
                  },
                },
                experimental: {
                  plugins: [
                    [
                      require.resolve('@swc/plugin-emotion'),
                      {
                        sourceMap: false,
                        autoLabel: 'always',
                        labelFormat: '[filename]-[local]',
                        importMap: {
                          '@emotion/css': {
                            css: { canonicalImport: ['@emotion/css', 'css'] },
                          },
                        },
                      },
                    ],
                  ],
                },
              },
            },
          },
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader'],
        },
        {
          test: /\.(png|jpe?g|gif|svg)$/,
          type: 'asset/resource',
          generator: {
            filename: isProduction ? '[hash][ext]' : '[file]',
          },
        },
      ],
    },
    optimization: {
      minimize: isProduction,
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            compress: {
              drop_console: ['log', 'info'],
            },
          },
        }),
      ],
    },
    output: {
      clean: true,
      filename: '[name].js',
      chunkFilename: isProduction ? '[name].js?_cache=[contenthash]' : '[name].js',
      library: {
        type: 'amd',
      },
      path: path.resolve(process.cwd(), 'dist'),
      publicPath: `public/plugins/${pluginJson.id}/`,
      uniqueName: pluginJson.id,
    },
    plugins: [
      virtualPublicPath,
      new webpack.BannerPlugin({
        banner: '/* Grafana Assistant onboarding plugin */',
        raw: true,
        entryOnly: true,
      }),
      new CopyWebpackPlugin({
        patterns: [
          { from: 'plugin.json', to: '.', transform: replaceTemplateVariables },
          { from: 'README.md', to: '.', noErrorOnMissing: true, transform: replaceTemplateVariables },
          { from: 'img/**/*', to: '.', noErrorOnMissing: true },
          { from: 'locales/**/*', to: '.', noErrorOnMissing: true },
          { from: '../LICENSE', to: '.' },
          { from: '../NOTICE', to: '.' },
        ],
      }),
    ],
    resolve: {
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
      modules: [path.resolve(process.cwd(), 'src'), 'node_modules'],
    },
  };
};

export default config;
