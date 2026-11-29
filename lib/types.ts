export type ThemeStyle = "solid" | "outline" | "shadow";

export type Theme = {
  bg: string;
  button: string;
  buttonText: string;
  style: ThemeStyle;
};

export type Profile = {
  id: string;
  user_id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  theme: Theme | null;
  created_at?: string;
};

export type ProfileLink = {
  id: string;
  profile_id: string;
  title: string;
  subtitle: string | null;
  url: string;
  icon: string | null;
  position: number;
  is_active: boolean;
  created_at?: string;
};

export type LinkFormValues = {
  title: string;
  url: string;
  subtitle: string;
  icon: string;
};

export type ActionResult = {
  error?: string;
  success?: boolean;
};

/** Result of a link mutation that needs to echo the authoritative row back. */
export type LinkMutationResult = ActionResult & {
  link?: ProfileLink;
};
