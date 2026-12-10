import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { FeedKind } from '../features/articles/types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  Details: { articleId: number; feedType?: FeedKind };
};

export type FavouritesStackParamList = {
  Favourites: undefined;
  Details: { articleId: number; feedType?: FeedKind };
};

export type ProfileStackParamList = {
  Profile: undefined;
  Settings: undefined;
  EditProfile: undefined;
};

export type AppTabsParamList = {
  ExploreTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

export type AuthStackScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<
  AuthStackParamList,
  T
>;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> = NativeStackScreenProps<
  HomeStackParamList,
  T
>;

export type FavouritesStackScreenProps<T extends keyof FavouritesStackParamList> =
  NativeStackScreenProps<FavouritesStackParamList, T>;

export type ProfileStackScreenProps<T extends keyof ProfileStackParamList> = NativeStackScreenProps<
  ProfileStackParamList,
  T
>;

export type AppTabScreenProps<T extends keyof AppTabsParamList> = BottomTabScreenProps<
  AppTabsParamList,
  T
>;
