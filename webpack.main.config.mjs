import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rules } from './webpack.rules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
    /**
     * This is the main entry point for your application, it's the first file
     * that runs in the main process.
     */
    entry: './src/main.js',
    devtool: 'source-map',
    module: {
        rules,
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src'),
            '@scripts': path.resolve(__dirname, 'scripts'),
        },
        extensions: ['.js', '.json'],
    },
};

