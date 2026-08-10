import { Exercise } from '../types';

export type RootStackParamList = {
  MainTabs: undefined;
  ExerciseDetail: { exercise: Exercise };
};
