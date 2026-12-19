// our own simple line icons (24×24), coloured by the text colour around them
type IconProps = React.SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      {children}
    </svg>
  );
}

export const HomeIcon = (p: IconProps) => <Icon {...p}><path d="M3 11 12 4l9 7" /><path d="M5 10v10h5v-6h4v6h5V10" /></Icon>;
export const NetworkIcon = (p: IconProps) => <Icon {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.2a5 5 0 0 1 5.5 4.8" /></Icon>;
export const JobsIcon = (p: IconProps) => <Icon {...p}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18" /></Icon>;
export const MessageIcon = (p: IconProps) => <Icon {...p}><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></Icon>;
export const BellIcon = (p: IconProps) => <Icon {...p}><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><path d="M10 20a2 2 0 0 0 4 0" /></Icon>;
export const SearchIcon = (p: IconProps) => <Icon {...p}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></Icon>;
export const CloseIcon = (p: IconProps) => <Icon {...p}><path d="M6 6l12 12M18 6 6 18" /></Icon>;
export const PlusIcon = (p: IconProps) => <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>;
export const PencilIcon = (p: IconProps) => <Icon {...p}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m14 6 4 4" /></Icon>;
export const TrashIcon = (p: IconProps) => <Icon {...p}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></Icon>;
export const LikeIcon = (p: IconProps) => <Icon {...p}><path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7" /></Icon>;
export const CommentIcon = (p: IconProps) => <Icon {...p}><path d="M4 5h16v11h-7l-5 4v-4H4z" /></Icon>;
export const ChevronDownIcon = (p: IconProps) => <Icon {...p}><path d="m6 9 6 6 6-6" /></Icon>;
export const ChevronRightIcon = (p: IconProps) => <Icon {...p}><path d="m9 6 6 6-6 6" /></Icon>;
export const ArrowRightIcon = (p: IconProps) => <Icon {...p}><path d="M4 12h16M14 6l6 6-6 6" /></Icon>;
export const RepostIcon = (p: IconProps) => <Icon {...p}><path d="M4 11V9a3 3 0 0 1 3-3h12M16 3l3 3-3 3" /><path d="M20 13v2a3 3 0 0 1-3 3H5M8 21l-3-3 3-3" /></Icon>;
export const SendIcon = (p: IconProps) => <Icon {...p}><path d="M21 3 3 10.5l7 2.5 2.5 7z" /><path d="m21 3-11 10" /></Icon>;
export const GlobeIcon = (p: IconProps) => <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9s1-6.3 3.5-9" /></Icon>;
export const ImageIcon = (p: IconProps) => <Icon {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="9.5" r="1.8" /><path d="m3 17 5-5 4 4 3-3 6 6" /></Icon>;
export const VideoIcon = (p: IconProps) => <Icon {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m10 9 5 3-5 3z" /></Icon>;
export const ArticleIcon = (p: IconProps) => <Icon {...p}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></Icon>;
// a badge with a speech line: "Celebrate an occasion"
export const CelebrateIcon = (p: IconProps) => <Icon {...p}><path d="M12 3l2.1 1.6 2.6-.2.8 2.5 2.2 1.4-.9 2.5.9 2.5-2.2 1.4-.8 2.5-2.6-.2L12 21l-2.1-1.6-2.6.2-.8-2.5-2.2-1.4.9-2.5-.9-2.5 2.2-1.4.8-2.5 2.6.2z" /><path d="M9 10.5h6M9 13.5h4" /></Icon>;
export const CalendarIcon = (p: IconProps) => <Icon {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" /></Icon>;
export const PollIcon = (p: IconProps) => <Icon {...p}><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M9 16v-4M12 16V8M15 16v-6" /></Icon>;
export const DocumentIcon = (p: IconProps) => <Icon {...p}><path d="M5 4h14v11l-5 5H5z" /><path d="M14 20v-5h5M8 8h8M8 11h6" /></Icon>;
export const ClockIcon = (p: IconProps) => <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon>;
export const EyeIcon = (p: IconProps) => <Icon {...p}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12" /><circle cx="12" cy="12" r="3" /></Icon>;
export const EyeOffIcon = (p: IconProps) => <Icon {...p}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12" /><circle cx="12" cy="12" r="3" /><path d="M3 3l18 18" /></Icon>;
export const CopyIcon = (p: IconProps) => <Icon {...p}><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2" /></Icon>;
export const UserIcon = (p: IconProps) => <Icon {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Icon>;
export const TwoRingsIcon = (p: IconProps) => <Icon {...p}><circle cx="9" cy="12" r="5" /><circle cx="15" cy="12" r="5" /></Icon>;
export const DotsIcon = (p: IconProps) => <Icon {...p}><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></Icon>;
export const ComposeIcon = (p: IconProps) => <Icon {...p}><path d="M12 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" /><path d="M10 14h3l8-8-3-3-8 8z" /></Icon>;
export const GridIcon = (p: IconProps) => <Icon {...p}>{[5, 12, 19].map((x) => [5, 12, 19].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="currentColor" stroke="none" />))}</Icon>;
export const GroupIcon = (p: IconProps) => <Icon {...p}><circle cx="12" cy="8" r="3" /><circle cx="5" cy="10" r="2" /><circle cx="19" cy="10" r="2" /><path d="M7 19a5 5 0 0 1 10 0M2 18a3 3 0 0 1 4.5-2.6M22 18a3 3 0 0 0-4.5-2.6" /></Icon>;
export const PageIcon = (p: IconProps) => <Icon {...p}><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 8h3v3H8zM14 8h2M14 11h2M8 15h8" /></Icon>;
export const NewsletterIcon = (p: IconProps) => <Icon {...p}><path d="M4 5h13v14H6a2 2 0 0 1-2-2z" /><path d="M17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 12h5M8 15h3" /></Icon>;
export const HashIcon = (p: IconProps) => <Icon {...p}><path d="M9 4 7 20M17 4l-2 16M4 9h16M3 15h16" /></Icon>;
export const MailIcon = (p: IconProps) => <Icon {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></Icon>;
export const SettingsIcon = (p: IconProps) => <Icon {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" /></Icon>;
// filled small triangle, LinkedIn puts one after "Anyone ▾" and the name in the composer
export const CaretDownIcon = (p: IconProps) => <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden {...p}><path d="M3 6h10l-5 5z" /></svg>;
export const CheckIcon = (p: IconProps) => <Icon {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Icon>;
export const DotIcon = (p: IconProps) => <Icon {...p}><circle cx="12" cy="12" r="4" fill="currentColor" /></Icon>;
export const CommentOffIcon = (p: IconProps) => <Icon {...p}><path d="M4 5h16v11h-7l-5 4v-4H4z" /><path d="M3 3l18 18" /></Icon>;

// filled versions of the header icons: LinkedIn shows the active page's icon solid
function Solid({ children, ...props }: IconProps) {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>{children}</svg>;
}
export const HomeSolidIcon = (p: IconProps) => <Solid {...p}><path d="M12 3.2 2.4 10.7l1.2 1.6L5 11.2V21h5.5v-6h3v6H19v-9.8l1.4 1.1 1.2-1.6z" /></Solid>;
export const NetworkSolidIcon = (p: IconProps) => <Solid {...p}><circle cx="9" cy="7.5" r="4" /><path d="M1.5 21a7.5 7.5 0 0 1 15 0z" /><circle cx="17.5" cy="8.5" r="3" /><path d="M17.8 13.3A6 6 0 0 1 22.5 19v1h-4.6a9 9 0 0 0-2.6-6.2 6 6 0 0 1 2.5-.5" /></Solid>;
export const JobsSolidIcon = (p: IconProps) => <Solid {...p}><path d="M9 3h6a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v3H2V8a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2m0 3h6V5H9z" /><path d="M2 13h8v2h4v-2h8v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" /></Solid>;
export const MessageSolidIcon = (p: IconProps) => <Solid {...p}><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 1-2m4 5v2h8V8zm0 4v2h5v-2z" /></Solid>;
export const BellSolidIcon = (p: IconProps) => <Solid {...p}><path d="M12 2a7 7 0 0 1 7 7v6l2.5 3H2.5L5 15V9a7 7 0 0 1 7-7m-3 18h6a3 3 0 0 1-6 0" /></Solid>;
export const BookmarkIcon = (p: IconProps) => <Icon {...p}><path d="M6 3h12v18l-6-4.5L6 21z" /></Icon>;
export const ListIcon = (p: IconProps) => <Icon {...p}><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></Icon>;
export const MenuIcon = (p: IconProps) => <Icon {...p}><path d="M4 6h16M4 12h16M4 18h16" /></Icon>;
export const StarIcon = (p: IconProps) => <Icon {...p}><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" /></Icon>;
export const StarSolidIcon = (p: IconProps) => <Solid {...p}><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" /></Solid>;
export const PaperclipIcon = (p: IconProps) => <Icon {...p}><path d="m20 11-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7" /></Icon>;
export const SmileIcon = (p: IconProps) => <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0" /><circle cx="9" cy="10" r=".6" fill="currentColor" /><circle cx="15" cy="10" r=".6" fill="currentColor" /></Icon>;
export const ChevronUpIcon = (p: IconProps) => <Icon {...p}><path d="m6 15 6-6 6 6" /></Icon>;
export const BriefcaseArt = (p: IconProps) => (
  <svg viewBox="0 0 80 64" aria-hidden {...p}>
    <rect x="28" y="4" width="24" height="10" rx="3" fill="none" stroke="#5b6f82" strokeWidth="4" />
    <rect x="4" y="12" width="72" height="22" rx="4" fill="#f5c97a" />
    <rect x="4" y="32" width="72" height="28" rx="4" fill="#5b6f82" />
    <rect x="35" y="29" width="10" height="8" rx="1.5" fill="#fff" />
  </svg>
);
// the jobs search's city box, the job page's apply form (resume upload) and its Share button
export const PinIcon = (p: IconProps) => <Icon {...p}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Icon>;
export const UploadIcon = (p: IconProps) => <Icon {...p}><path d="M12 15V4M7 9l5-5 5 5" /><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" /></Icon>;
export const ShareIcon = (p: IconProps) => <Icon {...p}><circle cx="18" cy="5.5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="18.5" r="2.5" /><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" /></Icon>;
export const ChevronLeftIcon = (p: IconProps) => <Icon {...p}><path d="m15 6-6 6 6 6" /></Icon>;
export const LockIcon = (p: IconProps) => <Icon {...p}><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></Icon>;
export const CameraIcon = (p: IconProps) => <Icon {...p}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></Icon>;
