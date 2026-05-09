import { lazy } from 'react';

export const routes = {
  WelcomeScreen: lazy(() => import('./screens/WelcomeScreen')),
  AuthScreen: lazy(() => import('./screens/AuthScreen')),
  HomeScreen: lazy(() => import('./screens/HomeScreen')),
  UploadPhotoScreen: lazy(() => import('./screens/UploadPhotoScreen')),
  AnalysisLoadingScreen: lazy(() => import('./screens/AnalysisLoadingScreen')),
  ResultsScreen: lazy(() => import('./screens/ResultsScreen')),
  HistoryScreen: lazy(() => import('./screens/HistoryScreen')),
  ProfileScreen: lazy(() => import('./screens/ProfileScreen')),
};
