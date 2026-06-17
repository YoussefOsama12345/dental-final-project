import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { TabBar } from '../components/TabBar';
import FindDoctor from './findADoctor';
import Home from './home';
import ModelAi from './modelAi';
import MyProfile from './myProfile';
import MyAppointments from './myAppointments';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();

function HomeStackScreen() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home" component={Home} />
    </HomeStack.Navigator>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="index" component={HomeStackScreen} />
      <Tab.Screen name="appointments" component={MyAppointments} />
      <Tab.Screen name="explore" component={FindDoctor} />
      <Tab.Screen name="modelAi" component={ModelAi} />
      <Tab.Screen name="profile" component={MyProfile} />
    </Tab.Navigator>
  );
}
