import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<TabParamList> | undefined;
  QuestionDetail: { questionId: string };
  Import: undefined;
  ManualQuestion: undefined;
};

export type TabParamList = {
  Home: undefined;
  Search: { packageId?: string } | undefined;
  Contents: undefined;
  Review: undefined;
  Settings: undefined;
};
