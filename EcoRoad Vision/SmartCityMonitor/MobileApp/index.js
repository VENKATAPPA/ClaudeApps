import { AppRegistry } from 'react-native';
import { Provider } from 'react-redux';
import React from 'react';
import App from './App';
import { store } from './src/store';
import { name as appName } from './app.json';

function Root() {
  return React.createElement(Provider, { store }, React.createElement(App, null));
}

AppRegistry.registerComponent(appName, () => Root);
