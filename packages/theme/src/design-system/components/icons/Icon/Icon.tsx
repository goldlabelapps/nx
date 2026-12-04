'use client';
import * as React from 'react';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import type { IconProps as LocalIconProps } from './types';
import PingpongballIcon from '../SVGIcons/PingpongballIcon';
import OliverIcon from '../SVGIcons/OliverIcon';
import FallmanagerIcon from '../SVGIcons/FallmanagerIcon';
import FlickrIcon from '../SVGIcons/FlickrIcon';
import OpenAIIcon from '../SVGIcons/OpenAIIcon';
import MacromediaIconIcon from '../SVGIcons/MacromediaIcon';
import BlokeyIcon from '../SVGIcons/BlokeyIcon';
import WordpressIcon from '../SVGIcons/WordpressIcon';
import GoldlabelIcon from '@mui/icons-material/LabelOutlined';
import ChromeIcon from '../SVGIcons/ChromeIcon';
import SafariIcon from '../SVGIcons/SafariIcon';
import EdgeIcon from '../SVGIcons/EdgeIcon';
import FirefoxIcon from '../SVGIcons/FirefoxIcon';
import IphoneIcon from '../SVGIcons/IphoneIcon';
import LinuxIcon from '../SVGIcons/LinuxIcon';
import MacIcon from '../SVGIcons/MacIcon';
import WindowsIcon from '../SVGIcons/WindowsIcon';
import XboxIcon from '../SVGIcons/XboxIcon';
import PluginsIcon from '@mui/icons-material/ExtensionOutlined';
import AskIcon from '@mui/icons-material/QuestionAnswerOutlined';
import WhenIcon from '@mui/icons-material/CalendarMonthOutlined';
import WhatIcon from '@mui/icons-material/HardwareOutlined';
import FilterIcon from '@mui/icons-material/SortOutlined';
import AccountIcon from '@mui/icons-material/SupervisedUserCircle';
import ExperienceIcon from '@mui/icons-material/AllInclusive';
import AdminIcon from '@mui/icons-material/Security';
import FilmIcon from '@mui/icons-material/Theaters';
import SkiIcon from '@mui/icons-material/DownhillSkiing';
import AndroidIcon from '@mui/icons-material/Android';
import HowIcon from '@mui/icons-material/ElectricBoltOutlined';
import WhoIcon from '@mui/icons-material/EscalatorWarningOutlined';
import CloseIcon from '@mui/icons-material/CloseOutlined';
import BugIcon from '@mui/icons-material/BugReportOutlined';
import GeolocatorIcon from '@mui/icons-material/Public';
import DesktopMacIcon from '@mui/icons-material/DesktopMacOutlined';
import DesktopIcon from '@mui/icons-material/DesktopWindowsOutlined';
import GithubIcon from '@mui/icons-material/GitHub';
import MobileIcon from '@mui/icons-material/PhoneAndroid';
import NotifyrIcon from '@mui/icons-material/MarkUnreadChatAlt';
import ResetIcon from '@mui/icons-material/RestartAlt';
import HomeIcon from '@mui/icons-material/HomeOutlined';
import NewsIcon from '@mui/icons-material/GradeOutlined';
import ExampleIcon from '@mui/icons-material/RocketLaunch';
import MedicalIcon from '@mui/icons-material/MedicalServicesOutlined';
import DarkmodeIcon from '@mui/icons-material/DarkModeOutlined';
import AccommodationIcon from '@mui/icons-material/Bed';
import LightModeIcon from '@mui/icons-material/LightModeOutlined';
import ActivitesIcon from '@mui/icons-material/DirectionsRun';
import DivingIcon from '@mui/icons-material/ScubaDiving';
import DiveshopIcon from '@mui/icons-material/RecommendOutlined';
import CancelIcon from '@mui/icons-material/CancelOutlined';
import SearchIcon from '@mui/icons-material/SearchOutlined';
import CategoryIcon from '@mui/icons-material/CategoryOutlined';
import SaveIcon from '@mui/icons-material/SaveOutlined';
import EditIcon from '@mui/icons-material/EditOutlined';
import LeafIcon from '@mui/icons-material/EnergySavingsLeafOutlined';
import ApiIcon from '@mui/icons-material/Code';
import SignoutIcon from '@mui/icons-material/ExitToAppOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import SuccessIcon from '@mui/icons-material/Check';
import InfoIcon from '@mui/icons-material/HelpOutline';
import EmailIcon from '@mui/icons-material/EmailOutlined';
import SigninIcon from '@mui/icons-material/LoginOutlined';
import SpyIcon from '@mui/icons-material/RemoveRedEye';
import ShareIcon from '@mui/icons-material/Share';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import MenuIcon from '@mui/icons-material/Menu';
import LeftIcon from '@mui/icons-material/ArrowBackOutlined';
import UpIcon from '@mui/icons-material/ArrowUpwardOutlined';
import RightIcon from '@mui/icons-material/ArrowForwardOutlined';
import DownIcon from '@mui/icons-material/ArrowDownwardOutlined';
import ScooterIcon from '@mui/icons-material/Moped';
import FoodIcon from '@mui/icons-material/Restaurant';
import StarIcon from '@mui/icons-material/StarOutlined';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import FacebookIcon from '@mui/icons-material/FacebookOutlined';
import TwitterIcon from '@mui/icons-material/Twitter';
import WebIcon from '@mui/icons-material/Language';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import ExpandIcon from '@mui/icons-material/MenuOpen';
import WhereIcon from '@mui/icons-material/LocationOnOutlined';
import TechstackIcon from '@mui/icons-material/CloudSync';
import FishIcon from '@mui/icons-material/Phishing';
import BackofficeIcon from '@mui/icons-material/SecurityOutlined';
import ShopIcon from '@mui/icons-material/ShoppingBasketOutlined';
import BarIcon from '@mui/icons-material/LocalBarOutlined';
import CarIcon from '@mui/icons-material/DirectionsCarOutlined';
import BoatIcon from '@mui/icons-material/DirectionsBoatOutlined';
import BusIcon from '@mui/icons-material/DirectionsBusOutlined';
import PoolIcon from '@mui/icons-material/PoolOutlined';
import DocIcon from '@mui/icons-material/Description';
import PluginIcon from '@mui/icons-material/ExtensionOutlined';
import LinguaIcon from '@mui/icons-material/TranslateOutlined';
import GoogleIcon from '@mui/icons-material/Google';
import WorkIcon from '@mui/icons-material/WorkHistory';
import BalanceIcon from '@mui/icons-material/Balance';
import JavascriptIcon from '@mui/icons-material/JavascriptOutlined';
import ScubaIcon from '@mui/icons-material/ScubaDivingOutlined';
import DockerIcon from '@mui/icons-material/StorageOutlined';
import SignupIcon from '@mui/icons-material/PersonAdd';
import FullscreenIcon from '@mui/icons-material/FullscreenOutlined';
import HideIcon from '@mui/icons-material/VisibilityOffOutlined';
import ShowIcon from '@mui/icons-material/VisibilityOutlined';
import BootIcon from '@mui/icons-material/DoNotStepOutlined';
import YoutubeIcon from '@mui/icons-material/YouTube';
import ForgetIcon from '@mui/icons-material/PersonRemove';
import AIIcon from '@mui/icons-material/Psychology';
import FolderIcon from '@mui/icons-material/FolderOutlined';
import CompanyIcon from '@mui/icons-material/Apartment';
import DesignIcon from '@mui/icons-material/PaletteOutlined';
import FeatureIcon from '@mui/icons-material/RocketLaunchOutlined';
import SitemapIcon from '@mui/icons-material/AccountTree';
import GoodfitIcon from '@mui/icons-material/InterpreterMode';
import SpeakwriteIcon from '@mui/icons-material/KeyboardVoice';
import ProductsIcon from '@mui/icons-material/Store';
import UbereduxIcon from '@mui/icons-material/StorageOutlined';
import CoreIcon from '@mui/icons-material/BarcodeReader';
import CopyIcon from '@mui/icons-material/CopyAllOutlined';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import JobIcon from '@mui/icons-material/EditSquare';
import DownloadIcon from '@mui/icons-material/Download';
import AddIcon from '@mui/icons-material/Add';
import PreviewIcon from '@mui/icons-material/Preview';
import PhotoIcon from '@mui/icons-material/CameraAlt';
import AlbumIcon from '@mui/icons-material/Collections';
import LinkIcon from '@mui/icons-material/Link';
import AboutIcon from '@mui/icons-material/HelpOutlineOutlined';
import ClientsIcon from '@mui/icons-material/PeopleAltOutlined';
import MoreIcon from '@mui/icons-material/MoreVert';
import DogIcon from '@mui/icons-material/Pets';
import UploadIcon from '@mui/icons-material/FileUpload';
import CaseIcon from '@mui/icons-material/WorkOutlined';
import CaseClosedIcon from '@mui/icons-material/WorkOffOutlined';
import CasesIcon from '@mui/icons-material/Cases';
import CaseClockIcon from '@mui/icons-material/WorkHistoryOutlined';
import TickIcon from '@mui/icons-material/DoneOutline';
import FilesIcon from '@mui/icons-material/Topic';
import PDFIcon from '@mui/icons-material/PictureAsPdf';
import UserIcon from '@mui/icons-material/Face';
import KIIcon from '@mui/icons-material/BackHandOutlined';
import VisitorsIcon from '@mui/icons-material/PeopleAltOutlined';
import VisitorIcon from '@mui/icons-material/PermIdentity';
import BikeIcon from '@mui/icons-material/TwoWheeler';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LogsIcon from '@mui/icons-material/List';
import RocketIcon from '@mui/icons-material/Rocket';
import ExpertiseIcon from '@mui/icons-material/Rocket';
import Web3DIcon from '@mui/icons-material/ThreeDRotation';
import TeamIcon from '@mui/icons-material/People';
import VanIcon from '@mui/icons-material/AirportShuttle';
import FullstackIcon from '@mui/icons-material/HorizontalSplit';
import TypescriptIcon from '@mui/icons-material/DataObject';
import BooksIcon from '@mui/icons-material/MenuBook';
import FreeIcon from '@mui/icons-material/CurrencyExchange';
import WritingIcon from '@mui/icons-material/BorderColor';
import TagsIcon from '@mui/icons-material/LocalOffer';
import TerminalIcon from '@mui/icons-material/Terminal';
import VapeIcon from '@mui/icons-material/SmokeFree';
import SendIcon from '@mui/icons-material/Send';
import BookIcon from '@mui/icons-material/MenuBook';
import MathsIcon from '@mui/icons-material/Calculate';
import VirusIcon from '@mui/icons-material/Coronavirus';
import ForwardIcon from '@mui/icons-material/Send';
import FirebaseIcon from '@mui/icons-material/Whatshot';
import MediaIcon from '@mui/icons-material/AttachFile';
import CashIcon from '@mui/icons-material/Savings';
import TenantIcon from '@mui/icons-material/Anchor';
import RequiredIcon from '@mui/icons-material/PriorityHigh';
import HeartIcon from '@mui/icons-material/Favorite';
import DessertIcon from '@mui/icons-material/Cake';
import AsianIcon from '@mui/icons-material/RamenDining';
import PublicIcon from '@mui/icons-material/Language';
import OrdersIcon from '@mui/icons-material/ShoppingCart';
import StarOnIcon from '@mui/icons-material/Star';
import StarOffIcon from '@mui/icons-material/StarBorder';
import TagIcon from '@mui/icons-material/Tag';
import FeaturesIcon from '@mui/icons-material/CheckCircle';
import SeniorityIcon from '@mui/icons-material/Elderly';
import FlagonIcon from '@mui/icons-material/Flag';
import FlagoffIcon from '@mui/icons-material/FlagOutlined';
import ProspectsIcon from '@mui/icons-material/DataSaverOff';
import StalkIcon from '@mui/icons-material/Camera';
import HammerIcon from '@mui/icons-material/Build';
import ArchiveIcon from '@mui/icons-material/ArchiveOutlined';
import InstallIcon from '@mui/icons-material/InstallDesktop';
import StopIcon from '@mui/icons-material/Stop';
import RandomIcon from '@mui/icons-material/Shuffle';

type IconComponent = React.ComponentType<SvgIconProps>;

const ICON_COMPONENTS: Record<string, IconComponent> = {
  'stop': StopIcon,
  'install': InstallIcon,
  'archive': ArchiveIcon,
  'hammer': HammerIcon,
  'stalk': StalkIcon,
  'flagon': FlagonIcon,
  'flagoff': FlagoffIcon,
  'prospects': ProspectsIcon,
  'devices': ProspectsIcon,
  'device': ProspectsIcon,
  'seniority': SeniorityIcon,
  'tag': TagIcon,
  'opensource': TagIcon,
  'features': FeaturesIcon,
  'staroff': StarOffIcon,
  'staron': StarOnIcon,
  'public': PublicIcon,
  'orders': OrdersIcon,
  'async': BlokeyIcon,
  'asian': AsianIcon,
  'cake': DessertIcon,
  'dessert': DessertIcon,
  'heart': HeartIcon,
  'required': RequiredIcon,
  'png': PhotoIcon,
  'tenant': TenantIcon,
  'cash': CashIcon,
  'media': MediaIcon,
  'forward': ForwardIcon,
  'notify': ForwardIcon,
  'firebase': FirebaseIcon,
  'virus': VirusIcon,
  'maths': MathsIcon,
  'book': BookIcon,
  'send': SendIcon,
  'vape': VapeIcon,
  'terminal': TerminalIcon,
  'core': CoreIcon,
  'tags': TagsIcon,
  'film': FilmIcon,
  'free': FreeIcon,
  'web3d': Web3DIcon,
  'typescript': TypescriptIcon,
  'fullstack': FullstackIcon,
  'expertise': ExpertiseIcon,
  'tick': TickIcon,
  'files': FilesIcon,
  'books': BooksIcon,
  'case': CaseIcon,
  'bike': BikeIcon,
  'caseclosed': CaseClosedIcon,
  'rocket': RocketIcon,
  'cases': CasesIcon,
  'pdf': PDFIcon,
  'ski': SkiIcon,
  'skiing': SkiIcon,
  'ki': KIIcon,
  'caseclock': CaseClockIcon,
  'aicase': CaseClockIcon,
  'plus': AddIcon,
  'new': AddIcon,
  'create': AddIcon,
  'user': UserIcon,
  'users': UserIcon,
  'visitor': VisitorIcon,
  'visitors': VisitorsIcon,
  'auth': UserIcon,
  'add': AddIcon,
  'clients': ClientsIcon,
  'flash': MacromediaIconIcon,
  'ai': AIIcon,
  'design': DesignIcon,
  'dog': DogIcon,
  'bouncer': BlokeyIcon,
  'uberedux': UbereduxIcon,
  'more': MoreIcon,
  'forget': ForgetIcon,
  'folder': FolderIcon,
  'company': CompanyIcon,
  'link': LinkIcon,
  'feature': FeatureIcon,
  'ask': AskIcon,
  'home': HomeIcon,
  'save': SaveIcon,
  'boot': BootIcon,
  'youtube': YoutubeIcon,
  'hide': HideIcon,
  'show': ShowIcon,
  'why': SearchIcon,
  'filters': FilterIcon,
  'filter': FilterIcon,
  'signup': SignupIcon,
  'what': WhatIcon,
  'how': HowIcon,
  'when': WhenIcon,
  'who': WhoIcon,
  'scuba': ScubaIcon,
  'docker': DockerIcon,
  'plugins': PluginsIcon,
  'js': JavascriptIcon,
  'javascript': JavascriptIcon,
  'oliver': OliverIcon,
  'google': GoogleIcon,
  'bug': BugIcon,
  'lingua': LinguaIcon,
  'plugin': PluginIcon,
  'doc': DocIcon,
  'reset': ResetIcon,
  'fullscreen': FullscreenIcon,
  'github': GithubIcon,
  'close': CloseIcon,
  'geolocator': GeolocatorIcon,
  'darkmode': DarkmodeIcon,
  'lightmode': LightModeIcon,
  'pool': PoolIcon,
  'bus': BusIcon,
  'boat': BoatIcon,
  'bar': BarIcon,
  'car': CarIcon,
  'shop': ShopIcon,
  'fish': FishIcon,
  'mobile': MobileIcon,
  'spy': SpyIcon,
  'seed': SpyIcon,
  'blog': NewsIcon,
  'accommodation': AccommodationIcon,
  'search': SearchIcon,
  'cancel': CancelIcon,
  'delete': DeleteIcon,
  'techstack': TechstackIcon,
  'backoffice': BackofficeIcon,
  'edit': EditIcon,
  'example': ExampleIcon,
  'examples': ExampleIcon,
  'team': TeamIcon,
  'goldlabel': GoldlabelIcon,
  'wordpress': WordpressIcon,
  'geo': WhereIcon,
  'where': WhereIcon,
  'whatsapp': WhatsAppIcon,
  'expand': ExpandIcon,
  'web': WebIcon,
  'twitter': TwitterIcon,
  'facebook': FacebookIcon,
  'fingerprint': FingerprintIcon,
  'ting': FingerprintIcon,
  'settings': SettingsIcon,
  'email': EmailIcon,
  'contact': EmailIcon,
  'share': ShareIcon,
  'leaf': LeafIcon,
  'star': StarIcon,
  'food': FoodIcon,
  'medical': MedicalIcon,
  'scooter': ScooterIcon,
  'diveshop': DiveshopIcon,
  'diving': DivingIcon,
  'activities': ActivitesIcon,
  'left': LeftIcon,
  'down': DownIcon,
  'up': UpIcon,
  'right': RightIcon,
  'menu': MenuIcon,
  'success': SuccessIcon,
  'categories': CategoryIcon,
  'category': CategoryIcon,
  'info': InfoIcon,
  'warning': WarningIcon,
  'error': ErrorIcon,
  'signout': SignoutIcon,
  'api': ApiIcon,
  'work': WorkIcon,
  'life': FallmanagerIcon,
  'legal': BalanceIcon,
  'balance': BalanceIcon,
  'signin': SigninIcon,
  'blokey': BlokeyIcon,
  'android': AndroidIcon,
  'openai': OpenAIIcon,
  'chrome': ChromeIcon,
  'desktop': DesktopIcon,
  'desktopmac': DesktopMacIcon,
  'edge': EdgeIcon,
  'firefox': FirefoxIcon,
  'safari': SafariIcon,
  'iphone': IphoneIcon,
  'mac': MacIcon,
  'macos': MacIcon,
  'xbox': XboxIcon,
  'windows': WindowsIcon,
  'linux': LinuxIcon,
  'pingpong': PingpongballIcon,
  'fallmanager': FallmanagerIcon,
  'account': AccountIcon,
  'members': AccountIcon,
  'news': NotifyrIcon,
  'notifyer': NotifyrIcon,
  'notifyr': NotifyrIcon,
  'admin': AdminIcon,
  'paywall': FingerprintIcon,
  'private': AdminIcon,
  'sitemap': SitemapIcon,
  'good-fit': GoodfitIcon,
  'products': ProductsIcon,
  'speak-write': SpeakwriteIcon,
  'random': RandomIcon,
  'copy': CopyIcon,
  'linkedin': LinkedInIcon,
  'job': JobIcon,
  'download': DownloadIcon,
  'preview': PreviewIcon,
  'flickr': FlickrIcon,
  'photo': PhotoIcon,
  'album': AlbumIcon,
  'upload': UploadIcon,
  'about': AboutIcon,
  'dashboard': DashboardIcon,
  'logs': LogsIcon,
  'experience': ExperienceIcon,
  'van': VanIcon,
  'writing': WritingIcon,
};

export type IconName = keyof typeof ICON_COMPONENTS;

export const ICON_NAMES = Object.keys(ICON_COMPONENTS).sort() as IconName[];

export type IconProps = LocalIconProps;

export default function Icon({ icon, color = 'inherit', size }: IconProps) {
  const normalizedKey = typeof icon === 'string' ? (icon.toLowerCase() as IconName) : undefined;
  const IconComponent = ICON_COMPONENTS[icon] || (normalizedKey ? ICON_COMPONENTS[normalizedKey] : undefined);

  if (IconComponent) {
    const resolvedSize = typeof size === 'number' ? `${size}px` : size;

    return (
      <IconComponent
        color={color}
        sx={resolvedSize ? { fontSize: resolvedSize } : undefined}
      />
    );
  }

  return <ErrorIcon color='warning' />;
}
