// File taken directly from in-class demo
const gulp = require('gulp');
const { spawn } = require('child_process');
const sass = require('gulp-sass')(require('sass'));

const webpack = require('webpack-stream');
const eslint = require('gulp-eslint-new');
const webpackConfig = require('./webpack.config.js');

let nodeProcess = null;

const sassTask = (done) => {
    gulp.src('./scss/style.scss')
        .pipe(sass().on('error', sass.logError))
        .pipe(gulp.dest('./hosted'));
    done();
};

const jsTask = (done) => {
    webpack(webpackConfig).pipe(gulp.dest('./hosted'));
    done();
};

const lintTask = (done) => {
    gulp.src('./server/**/*.js')
        .pipe(eslint({fix: true}))
        .pipe(eslint.format())
        .pipe(eslint.failAfterError());
    done();
};

const serverTask = (done) => {
  if(nodeProcess) {
    nodeProcess.kill();
  }
  nodeProcess = spawn('node', ['./server/app.js'], { stdio: 'inherit' });
  done();
};

const watch = (done) => {
    gulp.watch('./scss', { ignoreInitial: false }, sassTask);
    gulp.watch(['./client/*.js', './client/*.jsx'], { ignoreInitial: false }, jsTask);
    // gulp.watch('./server/**/*.js', { ignoreInitial: false }, gulp.series(lintTask, serverTask)); // Handled by Nodemon
    done();
};

module.exports = {
    sassTask,
    jsTask,
    lintTask,
    serverTask,
    watch,
};