import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DoctorTabBar } from '@/components/DoctorTabBar';
import AppointmentsDoctor from './appointmentsDoctor';
import DoctorFlowProfile from './doctorflowprofile';
import DoctorReports from './doctorReports';
import DoctorReviews from './doctorReviews';
import HomeDoctor from './homeDoctor';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();

const HomeStackScreen = () => {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeDoctor" component={HomeDoctor} />
    </HomeStack.Navigator>
  );
};

const DoctorMainTabs = () => {
  return (
    <Tab.Navigator
      tabBar={(props) => <DoctorTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="index" component={HomeStackScreen} />
      <Tab.Screen name="appointments" component={AppointmentsDoctor} />
      <Tab.Screen name="reports" component={DoctorReports} />
      <Tab.Screen name="reviews" component={DoctorReviews} />
      <Tab.Screen name="profile" component={DoctorFlowProfile} />
    </Tab.Navigator>
  );
};

export default DoctorMainTabs;
