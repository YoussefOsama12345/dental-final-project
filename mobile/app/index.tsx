import { I18nManager } from 'react-native';
import AllDoctors from '@/screens/allDoctors';
import Article from '@/screens/article';
import BookAppointment from '@/screens/bookAppointment';
import Children from '@/screens/children';
import Comments from '@/screens/comments';
import DailyDentalCare from '@/screens/dailyDentalCare';
import DailyMission from '@/screens/dailyMission';
import DoctorChatBot from '@/screens/doctorChatBot';
import DoctorProfile from '@/screens/doctorprofile';
import EditProfile from '@/screens/editProfile';
import FindDoctor from '@/screens/findADoctor';
import ForgetMyPassword from '@/screens/forgetMyPassword';
import HealthySmileGuide from '@/screens/healthySmileGuide';
import HelpSupport from '@/screens/helpSupport';
import Home from '@/screens/home';
import Login from '@/screens/login';
import MainTabs from '@/screens/MainTabs';
import MedicalHistory from '@/screens/medicalHistory';
import ModelAi from '@/screens/modelAi';
import MyProfile from '@/screens/myProfile';
import MyAppointments from '@/screens/myAppointments';
import OnboardOne from '@/screens/onboardingOne';
import OnboardThree from '@/screens/onboardingThree';
import OnboardTwo from '@/screens/onboardingTwo';
import OnlineReservation from '@/screens/onlineReservation';
import OTP from '@/screens/otp';
import PatientDetails from '@/screens/patientDetails';
import PatientInformationOn from '@/screens/patientInformationOn';
import Privacy from '@/screens/privacy';
import Register from '@/screens/register';
import ResetPassword from '@/screens/resetPassword';
import ResultGreen from '@/screens/resultGreen';
import ResultRed from '@/screens/resultRed';
import ResultYellow from '@/screens/resultYellow';
import ReviewSummary from '@/screens/reviewSummary';
import ScanDetails from '@/screens/scanDetails';
import Security from '@/screens/security';
import Settings from '@/screens/settings';
import Splash from '@/screens/splash';
import TechnicalSupport from '@/screens/technicalSupport';
import WayCommunication from '@/screens/wayCommunication';
import DoctorMainTabs from '@/screens/doctorMainTabs';
import DoctorAppointmentDetails from '@/screens/doctorAppointmentDetails';
import DoctorPatientDetails from '@/screens/doctorPatientDetails';
import DoctorEditProfile from '@/screens/doctorEditProfile';
import DoctorGallery from '@/screens/doctorGallery';
import DoctorNotifications from '@/screens/doctorNotifications';
import DoctorStatistics from '@/screens/doctorStatistics';
import DoctorSchedule from '@/screens/doctorSchedule';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

export default function Index() {
  return (
    <NavigationIndependentTree>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            animation: I18nManager.isRTL ? 'slide_from_left' : 'slide_from_right',
            animationDuration: 280,
            gestureEnabled: true,
          }}
          initialRouteName="Splash"
        >
          <Stack.Screen name="MainTabs" component={MainTabs} options={{ animation: 'fade' }} />
          <Stack.Screen
            name="DoctorMainTabs"
            component={DoctorMainTabs}
            options={{ animation: 'fade' }}
          />
          <Stack.Screen name="Splash" component={Splash} options={{ animation: 'fade' }} />
          <Stack.Screen name="Children" component={Children} />
          <Stack.Screen name="DailyMission" component={DailyMission} />
          <Stack.Screen name="MyProfile" component={MyProfile} />
          <Stack.Screen name="Settings" component={Settings} />
          <Stack.Screen name="Security" component={Security} />
          <Stack.Screen name="HelpSupport" component={HelpSupport} />
          <Stack.Screen name="Privacy" component={Privacy} />
          <Stack.Screen name="OnboardOne" component={OnboardOne} options={{ animation: 'fade' }} />
          <Stack.Screen name="OnboardTwo" component={OnboardTwo} />
          <Stack.Screen name="OnboardThree" component={OnboardThree} />
          <Stack.Screen
            name="Login"
            component={Login}
            options={{ animation: 'fade_from_bottom' }}
          />
          <Stack.Screen name="ForgetMyPassword" component={ForgetMyPassword} />
          <Stack.Screen name="Register" component={Register} />
          <Stack.Screen name="OTP" component={OTP} />
          <Stack.Screen name="ResetPassword" component={ResetPassword} />
          <Stack.Screen name="FindDoctor" component={FindDoctor} />
          <Stack.Screen name="PatientInformationOn" component={PatientInformationOn} />
          <Stack.Screen name="OnlineReservation" component={OnlineReservation} />
          <Stack.Screen name="ScanDetails" component={ScanDetails} />
          <Stack.Screen name="MedicalHistory" component={MedicalHistory} />
          <Stack.Screen name="MyAppointments" component={MyAppointments} />
          <Stack.Screen name="EditProfile" component={EditProfile} />
          <Stack.Screen name="PatientDetails" component={PatientDetails} />
          <Stack.Screen name="ReviewSummary" component={ReviewSummary} />
          <Stack.Screen name="WayCommunication" component={WayCommunication} />
          <Stack.Screen name="BookAppointment" component={BookAppointment} />
          <Stack.Screen name="Comments" component={Comments} />
          <Stack.Screen name="DoctorProfile" component={DoctorProfile} />
          <Stack.Screen name="AllDoctors" component={AllDoctors} />
          <Stack.Screen name="ModelAi" component={ModelAi} />
          <Stack.Screen
            name="ResultGreen"
            component={ResultGreen}
            options={{ animation: 'fade_from_bottom' }}
          />
          <Stack.Screen
            name="ResultYellow"
            component={ResultYellow}
            options={{ animation: 'fade_from_bottom' }}
          />
          <Stack.Screen
            name="ResultRed"
            component={ResultRed}
            options={{ animation: 'fade_from_bottom' }}
          />
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name="HealthySmileGuide" component={HealthySmileGuide} />
          <Stack.Screen name="DailyDentalCare" component={DailyDentalCare} />
          <Stack.Screen name="Article" component={Article} />
          <Stack.Screen name="DoctorChatBot" component={DoctorChatBot} />
          <Stack.Screen name="TechnicalSupport" component={TechnicalSupport} />
          <Stack.Screen name="DoctorAppointmentDetails" component={DoctorAppointmentDetails} />
          <Stack.Screen name="DoctorPatientDetails" component={DoctorPatientDetails} />
          <Stack.Screen name="DoctorEditProfile" component={DoctorEditProfile} />
          <Stack.Screen name="DoctorGallery" component={DoctorGallery} />
          <Stack.Screen name="DoctorNotifications" component={DoctorNotifications} />
          <Stack.Screen name="DoctorStatistics" component={DoctorStatistics} />
          <Stack.Screen name="DoctorSchedule" component={DoctorSchedule} />
        </Stack.Navigator>
      </NavigationContainer>
    </NavigationIndependentTree>
  );
}
