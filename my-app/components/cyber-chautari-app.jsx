"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Collapse,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  FormControlLabel,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Switch,
  Tabs,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  CheckCheck,
  Circle,
  EyeOff,
  FolderCopy,
  HeartHandshake,
  Headphones,
  LayoutGrid,
  Link as LinkIcon,
  Lock,
  Megaphone,
  MessageCircle,
  Plus,
  Save,
  Send,
  Shield,
  ShieldCheck,
  ShoppingBag,
  UserRoundCog,
  WalletCards,
  X,
  Flag,
  Users,
} from "lucide-react";

const COLORS = {
  gray: "#ebe9e9",
  cream: "#f3f8f2",
  blue: "#3581b8",
  peach: "#fcb07e",
  sage: "#dee2d6",
  ink: "#26343b",
  muted: "#64737a",
};

const CATEGORY = {
  phishing: { label: "Phishing & fake links", short: "Phishing", tone: "#e7f1f8", ink: "#28658f", icon: "link" },
  impersonation: { label: "Impersonation", short: "Impersonation", tone: "#fff0e5", ink: "#92572f", icon: "person_alert" },
  payments: { label: "Payments & wallets", short: "Payments", tone: "#edf1e7", ink: "#536b43", icon: "account_balance_wallet" },
  jobs: { label: "Jobs & offers", short: "Jobs & offers", tone: "#f1eaf7", ink: "#76578b", icon: "work_outline" },
  marketplace: { label: "Online marketplace", short: "Marketplace", tone: "#f3eee5", ink: "#82633a", icon: "shopping_bag" },
  other: { label: "Other warning", short: "Other", tone: COLORS.gray, ink: "#586873", icon: "campaign" },
};

const FILTERS = [
  { id: "all", label: "All posts", icon: "dynamic_feed" },
  { id: "phishing", label: "Phishing & fake links", icon: "link" },
  { id: "impersonation", label: "Impersonation", icon: "person_alert" },
  { id: "payments", label: "Payments & wallets", icon: "account_balance_wallet" },
  { id: "jobs", label: "Jobs & offers", icon: "work_outline" },
  { id: "marketplace", label: "Online marketplace", icon: "shopping_bag" },
  { id: "other", label: "Other warnings", icon: "campaign" },
];

const STORAGE_KEY = "cyber-chautari-community-v2";
const LIKES_KEY = "cyber-chautari-helpful-v2";
const SAVED_KEY = "cyber-chautari-saved-v2";

const starterPosts = [
  {
    id: "sample-phishing-01",
    category: "phishing",
    title: "A mobile-data reward message led to a sign-in page",
    story:
      "A forwarded message promised a free data reward and linked to a page that looked like a mobile provider's sign-in screen. The web address did not match the provider's official site, so I closed it without entering any details.",
    platform: "WhatsApp",
    author: "Anonymous member",
    anonymous: true,
    age: "Example scenario",
    helpful: 12,
    sample: true,
    comments: [
      { id: "sample-c1", author: "Community tip", text: "Check offers in your provider's official app or by typing its known website address yourself. Avoid links in forwarded messages." },
      { id: "sample-c2", author: "Another member", text: "I have seen similar reward messages. The unfamiliar address was the part that made me pause." },
    ],
  },
  {
    id: "sample-impersonation-02",
    category: "impersonation",
    title: "A page using a college logo asked students for an OTP",
    story:
      "An account using a familiar college logo sent a message about a scholarship list and asked for an OTP to confirm a place. The college later clarified through its usual notice channel that it had not sent the message.",
    platform: "Facebook / Instagram",
    author: "Campus community",
    anonymous: false,
    age: "Example scenario",
    helpful: 8,
    sample: true,
    comments: [
      { id: "sample-c3", author: "Community tip", text: "Contact the institution using details published on its official website. Never share an OTP with someone in a message." },
    ],
  },
  {
    id: "sample-payment-03",
    category: "payments",
    title: "A payment screenshot arrived, but the balance did not change",
    story:
      "A buyer sent a payment screenshot and asked for an item to be handed over quickly. The payment was not visible in the seller's own bank or wallet app, so they waited and checked independently.",
    platform: "Online marketplace",
    author: "Anonymous member",
    anonymous: true,
    age: "Example scenario",
    helpful: 19,
    sample: true,
    comments: [
      { id: "sample-c4", author: "Another member", text: "A screenshot is not proof that money arrived. Check the transaction inside your own bank or wallet app." },
      { id: "sample-c5", author: "Community tip", text: "Never share your PIN, password or OTP with someone who says they need it to complete a payment." },
    ],
  },
  {
    id: "sample-jobs-04",
    category: "jobs",
    title: "A part-time job offer required a registration payment",
    story:
      "A work-from-home offer promised high earnings for very little work. Before giving a clear job description, the sender asked for a registration payment. The organisation and the offer could not be independently verified.",
    platform: "SMS / Phone call",
    author: "Anonymous member",
    anonymous: true,
    age: "Example scenario",
    helpful: 15,
    sample: true,
    comments: [
      { id: "sample-c6", author: "Community tip", text: "Look up the organisation independently and be careful when an offer asks you to pay just to apply." },
    ],
  },
];

const initialForm = {
  title: "",
  story: "",
  category: "phishing",
  platform: "WhatsApp",
  displayName: "",
};

function MaterialSymbol({ name, size = 20, filled = false, sx = {} }) {
  const icons = {
    link: LinkIcon,
    person_alert: UserRoundCog,
    account_balance_wallet: WalletCards,
    work_outline: BriefcaseBusiness,
    shopping_bag: ShoppingBag,
    campaign: Megaphone,
    dynamic_feed: LayoutGrid,
    add: Plus,
    close: X,
    shield_with_heart: HeartHandshake,
    bookmark: Bookmark,
    bookmark_border: Bookmark,
    visibility_off: EyeOff,
    lock: Lock,
    fact_check: CheckCheck,
    arrow_forward: ArrowRight,
    privacy_tip: ShieldCheck,
    send: Send,
    shield: Shield,
    forum: MessageCircle,
    save: Save,
    report: Flag,
    groups_2: Users,
    folder_copy: FolderCopy,
    support_agent: Headphones,
  };
  const Icon = icons[name] || Circle;

  return (
    <Icon
      aria-hidden="true"
      size={size}
      fill={filled ? "currentColor" : "none"}
      strokeWidth={1.8}
      style={sx}
    />
  );
}

function Brand({ compact = false }) {
  return (
    <Stack direction="row" spacing={1.2} alignItems="center" sx={{ minWidth: 0 }}>
      <Box
        sx={{
          width: 42,
          height: 42,
          display: "grid",
          placeItems: "center",
          borderRadius: "13px",
          bgcolor: COLORS.blue,
          color: "#fff",
          flexShrink: 0,
        }}
      >
        <MaterialSymbol name="shield_with_heart" size={25} />
      </Box>
      {!compact && (
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 17, lineHeight: 1.15, color: COLORS.ink }}>
            Cyber Chautari
          </Typography>
          <Typography sx={{ fontSize: 11, letterSpacing: "0.035em", color: COLORS.muted }}>
            साइबर चौतारी
          </Typography>
        </Box>
      )}
    </Stack>
  );
}

function SideNavigation({ active, onSelect, onCreate, onSupport, savedCount = 0, mobile = false, onClose }) {
  const select = (id) => {
    onSelect(id);
    if (onClose) onClose();
  };

  return (
    <Box sx={{ width: mobile ? 286 : "100%", py: mobile ? 2 : 0 }}>
      {mobile && (
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, pb: 2 }}>
          <Brand />
          <IconButton aria-label="Close navigation" onClick={onClose}>
            <MaterialSymbol name="close" />
          </IconButton>
        </Stack>
      )}
      <Stack spacing={1.8}>
        <Box>
          <Typography sx={{ px: 1.5, mb: 0.7, fontSize: 11, fontWeight: 700, color: COLORS.muted, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Community board
          </Typography>
          <List disablePadding>
            {FILTERS.map((item) => (
              <ListItem key={item.id} disablePadding>
                <ListItemButton selected={active === item.id} onClick={() => select(item.id)}>
                  <ListItemIcon sx={{ minWidth: 35, color: active === item.id ? COLORS.blue : COLORS.muted }}>
                    <MaterialSymbol name={item.icon} size={20} />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontSize: 13, fontWeight: active === item.id ? 700 : 500 }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>

        <Divider />

        <Box>
          <Typography sx={{ px: 1.5, mb: 0.7, fontSize: 11, fontWeight: 700, color: COLORS.muted, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Your space
          </Typography>
          <List disablePadding>
            <ListItem disablePadding>
              <ListItemButton selected={active === "saved"} onClick={() => select("saved")}>
                <ListItemIcon sx={{ minWidth: 35 }}>
                  <MaterialSymbol name="bookmark_border" size={20} />
                </ListItemIcon>
                <ListItemText primary="Saved posts" primaryTypographyProps={{ fontSize: 13, fontWeight: 500 }} />
                {savedCount > 0 && <Chip label={savedCount} size="small" sx={{ height: 22, bgcolor: COLORS.gray }} />}
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton onClick={onSupport}>
                <ListItemIcon sx={{ minWidth: 35 }}>
                  <MaterialSymbol name="groups" size={20} />
                </ListItemIcon>
                <ListItemText primary="Support circles" primaryTypographyProps={{ fontSize: 13, fontWeight: 500 }} />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>

        <Paper variant="outlined" sx={{ p: 1.7, mt: 0.5, bgcolor: "#fff", borderColor: COLORS.sage }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.7 }}>
            <MaterialSymbol name="edit_note" size={19} sx={{ color: COLORS.blue }} />
            <Typography fontSize={13} fontWeight={700}>Have something to share?</Typography>
          </Stack>
          <Typography fontSize={12} color="text.secondary" sx={{ mb: 1.4, lineHeight: 1.55 }}>
            A short, careful warning can help someone pause before they act.
          </Typography>
          <Button fullWidth variant="contained" onClick={onCreate} startIcon={<MaterialSymbol name="add" />}>
            Share a warning
          </Button>
        </Paper>
      </Stack>
    </Box>
  );
}

function CategoryChip({ category }) {
  const item = CATEGORY[category] || CATEGORY.other;
  return (
    <Chip
      size="small"
      label={item.short}
      sx={{ bgcolor: item.tone, color: item.ink, height: 25, fontSize: 11, fontWeight: 700 }}
    />
  );
}

function PostCard({ post, liked, saved, onHelpful, onSave, onToggleComments, commentsOpen, commentDraft, onCommentDraft, onCommentSubmit }) {
  const category = CATEGORY[post.category] || CATEGORY.other;
  const initials = post.anonymous ? "A" : (post.author || "M").slice(0, 1).toUpperCase();

  return (
    <Card component="article" sx={{ overflow: "hidden" }}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 }, pb: 1.6 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1.5}>
          <Stack direction="row" spacing={1.2} alignItems="center" sx={{ minWidth: 0 }}>
            <Avatar
              sx={{ width: 38, height: 38, bgcolor: post.anonymous ? "#e7edf0" : "#dcecf6", color: post.anonymous ? "#566975" : COLORS.blue, fontSize: 14, fontWeight: 700 }}
            >
              {post.anonymous ? <MaterialSymbol name="person_off" size={20} /> : initials}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography fontSize={13} fontWeight={700} noWrap>{post.author}</Typography>
              <Stack direction="row" alignItems="center" spacing={0.7} flexWrap="wrap">
                <Typography fontSize={11} color="text.secondary">{post.age || "Shared by community"}</Typography>
                <Typography fontSize={11} color="text.disabled">·</Typography>
                <Typography fontSize={11} color="text.secondary">{post.platform}</Typography>
              </Stack>
            </Box>
          </Stack>
          <Tooltip title="Example content for the prototype">
            <Chip size="small" label={post.sample ? "Example" : "Community post"} variant="outlined" sx={{ borderColor: post.sample ? "#e5d4c7" : COLORS.sage, color: "text.secondary", fontSize: 10, height: 23, flexShrink: 0 }} />
          </Tooltip>
        </Stack>

        <Box sx={{ mt: 1.7 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.8 }}>
            <CategoryChip category={post.category} />
          </Stack>
          <Typography component="h3" sx={{ fontSize: { xs: 16, sm: 17 }, lineHeight: 1.4, fontWeight: 700, color: COLORS.ink }}>
            {post.title}
          </Typography>
          <Typography sx={{ mt: 0.9, fontSize: 13, lineHeight: 1.75, color: "text.secondary", whiteSpace: "pre-wrap" }}>
            {post.story}
          </Typography>
        </Box>
      </CardContent>

      <Divider />
      <CardActions sx={{ px: { xs: 1.5, sm: 2 }, py: 0.8, justifyContent: "space-between" }}>
        <Stack direction="row" spacing={0.3}>
          <Button
            size="small"
            color={liked ? "primary" : "inherit"}
            onClick={() => onHelpful(post.id)}
            startIcon={<MaterialSymbol name={liked ? "thumb_up" : "thumb_up_off_alt"} size={18} filled={liked} />}
            sx={{ color: liked ? COLORS.blue : "text.secondary", minWidth: 0, px: 1 }}
          >
            Helpful <Box component="span" sx={{ ml: 0.4, fontWeight: 700 }}>{post.helpful || 0}</Box>
          </Button>
          <Button
            size="small"
            color="inherit"
            onClick={() => onToggleComments(post.id)}
            startIcon={<MaterialSymbol name="chat_bubble_outline" size={18} />}
            sx={{ color: "text.secondary", minWidth: 0, px: 1 }}
          >
            {post.comments?.length || 0} replies
          </Button>
        </Stack>
        <Tooltip title={saved ? "Remove saved post" : "Save post"}>
          <IconButton size="small" onClick={() => onSave(post.id)} aria-label={saved ? "Remove saved post" : "Save post"} sx={{ color: saved ? COLORS.blue : "text.secondary" }}>
            <MaterialSymbol name={saved ? "bookmark" : "bookmark_border"} size={20} filled={saved} />
          </IconButton>
        </Tooltip>
      </CardActions>

      <Collapse in={commentsOpen} timeout="auto" unmountOnExit>
        <Divider />
        <Box sx={{ p: { xs: 2, sm: 2.5 }, pt: 1.8, bgcolor: "#fbfcfa" }}>
          <Typography fontSize={12} fontWeight={700} sx={{ mb: 1.2 }}>Community replies</Typography>
          <Stack spacing={1.2}>
            {(post.comments || []).map((comment) => (
              <Stack key={comment.id} direction="row" spacing={1} alignItems="flex-start">
                <Avatar sx={{ width: 27, height: 27, bgcolor: "#e9eeea", color: "#53636b", fontSize: 10, fontWeight: 700 }}>
                  {(comment.author || "M").slice(0, 1).toUpperCase()}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography fontSize={11} fontWeight={700}>{comment.author}</Typography>
                  <Typography fontSize={12} color="text.secondary" sx={{ lineHeight: 1.65 }}>{comment.text}</Typography>
                </Box>
              </Stack>
            ))}
            {(!post.comments || post.comments.length === 0) && (
              <Typography fontSize={12} color="text.secondary">No replies yet. Add a helpful, respectful response.</Typography>
            )}
          </Stack>
          <Box component="form" onSubmit={(event) => onCommentSubmit(event, post.id)} sx={{ display: "flex", gap: 1, mt: 1.8 }}>
            <TextField
              size="small"
              fullWidth
              value={commentDraft || ""}
              onChange={(event) => onCommentDraft(post.id, event.target.value)}
              placeholder="Add a useful reply…"
              inputProps={{ maxLength: 500, "aria-label": "Write a reply" }}
            />
            <Button type="submit" variant="contained" aria-label="Send reply" sx={{ minWidth: 44, px: 1 }}>
              <MaterialSymbol name="send" size={18} />
            </Button>
          </Box>
          <Typography fontSize={10} color="text.secondary" sx={{ mt: 0.8 }}>
            Keep replies factual. Don't post names, phone numbers, account IDs or private screenshots.
          </Typography>
        </Box>
      </Collapse>
    </Card>
  );
}

function InfoRow({ icon, title, text }) {
  return (
    <Stack direction="row" spacing={1.2} alignItems="flex-start">
      <Box sx={{ width: 30, height: 30, borderRadius: 2, display: "grid", placeItems: "center", bgcolor: "#e7f1f8", color: COLORS.blue, flexShrink: 0 }}>
        <MaterialSymbol name={icon} size={18} />
      </Box>
      <Box>
        <Typography fontSize={12} fontWeight={700}>{title}</Typography>
        <Typography fontSize={11} color="text.secondary" sx={{ mt: 0.2, lineHeight: 1.55 }}>{text}</Typography>
      </Box>
    </Stack>
  );
}

export default function CyberChautariApp() {
  const [posts, setPosts] = useState(starterPosts);
  const [likedIds, setLikedIds] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [ready, setReady] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [sort, setSort] = useState("latest");
  const [search, setSearch] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [openCreate, setOpenCreate] = useState(false);
  const [openSupport, setOpenSupport] = useState(false);
  const [openSafety, setOpenSafety] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [expandedPost, setExpandedPost] = useState(null);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [form, setForm] = useState(initialForm);
  const [anonymous, setAnonymous] = useState(true);
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => {
    try {
      const storedPosts = window.localStorage.getItem(STORAGE_KEY);
      const storedLikes = window.localStorage.getItem(LIKES_KEY);
      const storedSaved = window.localStorage.getItem(SAVED_KEY);
      if (storedPosts) setPosts(JSON.parse(storedPosts));
      if (storedLikes) setLikedIds(JSON.parse(storedLikes));
      if (storedSaved) setSavedIds(JSON.parse(storedSaved));
    } catch (error) {
      console.warn("Cyber Chautari local demo data could not be loaded.", error);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
      window.localStorage.setItem(LIKES_KEY, JSON.stringify(likedIds));
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch (error) {
      console.warn("Cyber Chautari local demo data could not be saved.", error);
    }
  }, [posts, likedIds, savedIds, ready]);

  const visiblePosts = useMemo(() => {
    let result = [...posts];
    if (activeFilter !== "all" && activeFilter !== "saved") {
      result = result.filter((post) => post.category === activeFilter);
    }
    if (activeFilter === "saved" || savedOnly) {
      result = result.filter((post) => savedIds.includes(post.id));
    }
    const query = search.trim().toLowerCase();
    if (query) {
      result = result.filter((post) =>
        [post.title, post.story, post.platform, post.author, CATEGORY[post.category]?.label]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query)),
      );
    }
    if (sort === "helpful") result.sort((a, b) => (b.helpful || 0) - (a.helpful || 0));
    return result;
  }, [posts, activeFilter, search, sort, savedIds, savedOnly]);

  const showToast = (message, severity = "success") => setToast({ open: true, message, severity });

  const handleFilter = (id) => {
    setActiveFilter(id);
    setSavedOnly(id === "saved");
    setSearch("");
  };

  const handleHelpful = (id) => {
    const alreadyLiked = likedIds.includes(id);
    setLikedIds((previous) => alreadyLiked ? previous.filter((value) => value !== id) : [...previous, id]);
    setPosts((previous) => previous.map((post) => post.id === id ? { ...post, helpful: Math.max(0, (post.helpful || 0) + (alreadyLiked ? -1 : 1)) } : post));
  };

  const handleSave = (id) => {
    const alreadySaved = savedIds.includes(id);
    setSavedIds((previous) => alreadySaved ? previous.filter((value) => value !== id) : [...previous, id]);
    showToast(alreadySaved ? "Removed from saved posts." : "Saved for later.");
  };

  const handleCreatePost = (event) => {
    event.preventDefault();
    const title = form.title.trim();
    const story = form.story.trim();
    if (title.length < 8 || story.length < 25) {
      showToast("Add a clear title and a little more detail before sharing.", "warning");
      return;
    }
    const newPost = {
      id: `post-${Date.now()}`,
      category: form.category,
      title,
      story,
      platform: form.platform,
      author: anonymous ? "Anonymous member" : (form.displayName.trim() || "Community member"),
      anonymous,
      age: "Just now · Local demo",
      helpful: 0,
      sample: false,
      comments: [],
    };
    setPosts((previous) => [newPost, ...previous]);
    setActiveFilter("all");
    setSavedOnly(false);
    setSort("latest");
    setSearch("");
    setExpandedPost(null);
    setForm(initialForm);
    setAnonymous(true);
    setOpenCreate(false);
    showToast("Your warning was added to this browser's demo feed.");
  };

  const handleCommentDraft = (id, value) => setCommentDrafts((previous) => ({ ...previous, [id]: value }));

  const handleCommentSubmit = (event, id) => {
    event.preventDefault();
    const text = (commentDrafts[id] || "").trim();
    if (!text) return;
    setPosts((previous) => previous.map((post) => post.id === id
      ? { ...post, comments: [...(post.comments || []), { id: `reply-${Date.now()}`, author: "Community member", text }] }
      : post));
    setCommentDrafts((previous) => ({ ...previous, [id]: "" }));
    showToast("Reply added to the local demo.");
  };

  const handleShareDialogClose = () => {
    setOpenCreate(false);
    setForm(initialForm);
    setAnonymous(true);
  };

  const drawerContent = (
    <SideNavigation
      active={activeFilter}
      onSelect={handleFilter}
      onCreate={() => { setMobileNav(false); setOpenCreate(true); }}
      onSupport={() => { setMobileNav(false); setOpenSupport(true); }}
      savedCount={savedIds.length}
      mobile
      onClose={() => setMobileNav(false)}
    />
  );

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar position="sticky" component="header">
        <Container maxWidth="xl" disableGutters sx={{ px: { xs: 1.5, sm: 3 } }}>
          <Toolbar disableGutters sx={{ minHeight: 70, gap: 2 }}>
            <IconButton
              aria-label="Open navigation"
              onClick={() => setMobileNav(true)}
              sx={{ display: { xs: "inline-flex", md: "none" }, color: "text.primary", ml: -0.5 }}
            >
              <MaterialSymbol name="menu" />
            </IconButton>
            <Box component="a" href="#home" sx={{ display: "inline-flex", textDecoration: "none", alignItems: "center" }}>
              <Brand />
            </Box>
            <Stack direction="row" spacing={0.5} sx={{ ml: 4, display: { xs: "none", md: "flex" } }}>
              <Button color="inherit" href="#community" sx={{ color: COLORS.blue, fontWeight: 700 }}>Community</Button>
              <Button color="inherit" href="#safety" sx={{ color: "text.secondary" }}>Safety guide</Button>
              <Button color="inherit" href="#reporting" sx={{ color: "text.secondary" }}>Reporting</Button>
            </Stack>
            <Box sx={{ flex: 1 }} />
            <Button
              variant="outlined"
              color="primary"
              startIcon={<MaterialSymbol name="help_outline" size={18} />}
              onClick={() => setOpenSafety(true)}
              sx={{ display: { xs: "none", sm: "inline-flex" } }}
            >
              How to stay safe
            </Button>
            <Button variant="contained" onClick={() => setOpenCreate(true)} startIcon={<MaterialSymbol name="add" />} sx={{ whiteSpace: "nowrap" }}>
              <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>Share a warning</Box>
              <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>Share</Box>
            </Button>
          </Toolbar>
        </Container>
      </AppBar>

      <Container id="home" maxWidth="xl" sx={{ py: { xs: 2, md: 3.2 }, px: { xs: 1.5, sm: 3 } }}>
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 2.2, sm: 3 },
            mb: 3,
            bgcolor: "#fff",
            borderColor: COLORS.sage,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box sx={{ position: "absolute", width: 5, left: 0, top: 0, bottom: 0, bgcolor: COLORS.blue }} />
          <Stack direction={{ xs: "column", md: "row" }} spacing={2.5} alignItems={{ xs: "flex-start", md: "center" }} justifyContent="space-between">
            <Box sx={{ maxWidth: 680 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <Chip label="नेपालको समुदायमा आधारित साइबर सुरक्षा" size="small" sx={{ bgcolor: "#e7f1f8", color: COLORS.blue, fontWeight: 700 }} />
                <Typography fontSize={11} color="text.secondary">A community prototype</Typography>
              </Stack>
              <Typography component="h1" sx={{ fontSize: { xs: 25, sm: 31, md: 35 }, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1.2 }}>
                A warning shared is a warning multiplied.
              </Typography>
              <Typography sx={{ mt: 0.8, maxWidth: 650, fontSize: 14, color: "text.secondary", lineHeight: 1.7 }}>
                A place for students, families and neighbours to compare suspicious messages, learn from close calls and find the right place to report online fraud.
              </Typography>
            </Box>
            <Box sx={{ minWidth: { md: 230 }, maxWidth: { md: 260 }, width: { xs: "100%", md: "auto" } }}>
              <Stack direction="row" spacing={1.2} alignItems="center" sx={{ p: 1.5, borderRadius: 2.5, bgcolor: "#f3f8f2", border: `1px solid ${COLORS.sage}` }}>
                <Box sx={{ width: 38, height: 38, borderRadius: 2, display: "grid", placeItems: "center", bgcolor: "#fff0e5", color: "#92572f" }}>
                  <MaterialSymbol name="forum" size={21} />
                </Box>
                <Box>
                  <Typography fontSize={13} fontWeight={700}>Not sure about a message?</Typography>
                  <Typography fontSize={11} color="text.secondary">Ask before you act.</Typography>
                </Box>
              </Stack>
            </Box>
          </Stack>
        </Paper>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "210px minmax(0, 1fr)", lg: "220px minmax(0, 1fr) 286px" },
            gap: { xs: 2, md: 2.5, lg: 3 },
            alignItems: "start",
          }}
        >
          <Box sx={{ display: { xs: "none", md: "block" }, position: "sticky", top: 92 }}>
            <SideNavigation
              active={activeFilter}
              onSelect={handleFilter}
              onCreate={() => setOpenCreate(true)}
              onSupport={() => setOpenSupport(true)}
              savedCount={savedIds.length}
            />
          </Box>

          <Box id="community" sx={{ minWidth: 0 }}>
            <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ xs: "stretch", sm: "center" }} justifyContent="space-between" spacing={1.5} sx={{ mb: 2 }}>
              <Box>
                <Typography component="h2" sx={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.025em" }}>
                  {activeFilter === "saved" ? "Saved posts" : activeFilter === "all" ? "Community board" : CATEGORY[activeFilter]?.label || "Community board"}
                </Typography>
                <Typography fontSize={12} color="text.secondary" sx={{ mt: 0.3 }}>
                  Read carefully. Share respectfully. Protect personal information.
                </Typography>
              </Box>
              <TextField
                size="small"
                placeholder="Search warnings"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                sx={{ width: { xs: "100%", sm: 230 } }}
                inputProps={{ "aria-label": "Search warnings" }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><MaterialSymbol name="search" size={19} sx={{ color: "text.secondary" }} /></InputAdornment>,
                  endAdornment: search ? <InputAdornment position="end"><IconButton size="small" onClick={() => setSearch("")} aria-label="Clear search"><MaterialSymbol name="close" size={17} /></IconButton></InputAdornment> : null,
                }}
              />
            </Stack>

            <Paper variant="outlined" sx={{ px: 1.2, mb: 2, borderColor: COLORS.sage, bgcolor: "#fff" }}>
              <Tabs
                value={sort}
                onChange={(_, value) => setSort(value)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{ minHeight: 44, "& .MuiTab-root": { minHeight: 44, px: 1.6, fontSize: 12, fontWeight: 600, textTransform: "none" } }}
              >
                <Tab value="latest" label="Latest" />
                <Tab value="helpful" label="Most helpful" />
              </Tabs>
            </Paper>

            <Alert
              severity="info"
              icon={<MaterialSymbol name="info" size={20} />}
              sx={{ mb: 2, bgcolor: "#eaf3f8", color: "#315c76", border: "1px solid #d4e5ef", "& .MuiAlert-icon": { color: COLORS.blue } }}
            >
              <Typography fontSize={11.5} lineHeight={1.6}>
                <strong>Prototype feed:</strong> Posts marked “Example” are sample scenarios, not verified reports about real people or organisations. Posts you add are saved only in this browser.
              </Typography>
            </Alert>

            <Stack spacing={1.7}>
              {visiblePosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  liked={likedIds.includes(post.id)}
                  saved={savedIds.includes(post.id)}
                  onHelpful={handleHelpful}
                  onSave={handleSave}
                  onToggleComments={(id) => setExpandedPost((current) => current === id ? null : id)}
                  commentsOpen={expandedPost === post.id}
                  commentDraft={commentDrafts[post.id] || ""}
                  onCommentDraft={handleCommentDraft}
                  onCommentSubmit={handleCommentSubmit}
                />
              ))}
              {visiblePosts.length === 0 && (
                <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderColor: COLORS.sage }}>
                  <Box sx={{ width: 48, height: 48, mx: "auto", mb: 1.3, borderRadius: 3, bgcolor: "#e7f1f8", color: COLORS.blue, display: "grid", placeItems: "center" }}>
                    <MaterialSymbol name="search_off" size={25} />
                  </Box>
                  <Typography fontWeight={700}>No matching posts</Typography>
                  <Typography fontSize={12} color="text.secondary" sx={{ mt: 0.5 }}>Try another search or choose a different category.</Typography>
                  <Button onClick={() => { setSearch(""); setActiveFilter("all"); setSavedOnly(false); }} sx={{ mt: 1.2 }}>Clear filters</Button>
                </Paper>
              )}
            </Stack>
          </Box>

          <Stack spacing={2} sx={{ display: { xs: "none", lg: "flex" }, position: "sticky", top: 92 }}>
            <Paper id="reporting" variant="outlined" sx={{ p: 2.2, borderColor: COLORS.sage, bgcolor: "#fff" }}>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.1 }}>
                <Box sx={{ width: 34, height: 34, display: "grid", placeItems: "center", borderRadius: 2, bgcolor: "#fff0e5", color: "#92572f" }}>
                  <MaterialSymbol name="account_balance" size={20} />
                </Box>
                <Typography fontSize={14} fontWeight={700}>Official reporting</Typography>
              </Stack>
              <Typography fontSize={12} color="text.secondary" sx={{ lineHeight: 1.65, mb: 1.4 }}>
                For a real incident, use Nepal Police Cyber Bureau guidance and keep your evidence private and intact.
              </Typography>
              <Button
                fullWidth
                variant="contained"
                component="a"
                href="https://cyberbureau.nepalpolice.gov.np/report-cyber-crime/"
                target="_blank"
                rel="noreferrer"
                endIcon={<MaterialSymbol name="open_in_new" size={17} />}
              >
                Reporting steps & forms
              </Button>
              <Button
                fullWidth
                size="small"
                component="a"
                href="https://cyberbureau.nepalpolice.gov.np/about-us/contact-us/"
                target="_blank"
                rel="noreferrer"
                sx={{ mt: 0.6 }}
              >
                Contact Cyber Bureau
              </Button>
              <Divider sx={{ my: 1.3 }} />
              <Stack direction="row" spacing={1} alignItems="center">
                <MaterialSymbol name="call" size={17} sx={{ color: COLORS.blue }} />
                <Box>
                  <Typography fontSize={11} color="text.secondary">Duty officer (24 × 7)</Typography>
                  <Typography fontSize={12} fontWeight={700}>+977 9851286770</Typography>
                </Box>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
                <MaterialSymbol name="mail" size={17} sx={{ color: COLORS.blue }} />
                <Typography fontSize={11.5} sx={{ overflowWrap: "anywhere" }}>cyberbureau@nepalpolice.gov.np</Typography>
              </Stack>
            </Paper>

            <Paper id="safety" variant="outlined" sx={{ p: 2.2, borderColor: COLORS.sage, bgcolor: "#fff" }}>
              <Typography fontSize={14} fontWeight={700} sx={{ mb: 1.5 }}>Before you share</Typography>
              <Stack spacing={1.5}>
                <InfoRow icon="visibility_off" title="Remove identifying details" text="Hide names, phone numbers, account IDs, addresses and faces." />
                <InfoRow icon="lock" title="Keep secrets private" text="Never post passwords, PINs, OTPs or recovery codes." />
                <InfoRow icon="fact_check" title="Describe what happened" text="Share the message pattern and platform, not accusations or guesses." />
              </Stack>
              <Button size="small" onClick={() => setOpenSafety(true)} endIcon={<MaterialSymbol name="arrow_forward" size={17} />} sx={{ mt: 1.5, px: 0 }}>
                Community safety rules
              </Button>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2.2, borderColor: COLORS.sage, bgcolor: "#fff" }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.8 }}>
                <MaterialSymbol name="groups" size={20} sx={{ color: COLORS.blue }} />
                <Typography fontSize={14} fontWeight={700}>Support, not confrontation</Typography>
              </Stack>
              <Typography fontSize={11.5} color="text.secondary" sx={{ lineHeight: 1.65 }}>
                People with similar experiences can help each other organise information and find support. Don't contact, threaten or publicly identify suspected scammers.
              </Typography>
              <Button size="small" onClick={() => setOpenSupport(true)} sx={{ mt: 1.1, px: 0 }} endIcon={<MaterialSymbol name="arrow_forward" size={17} />}>
                About support circles
              </Button>
            </Paper>
          </Stack>
        </Box>

        <Box component="footer" sx={{ mt: 4, pt: 2.2, borderTop: `1px solid ${COLORS.sage}` }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Brand compact />
              <Typography fontSize={11} color="text.secondary">Cyber Chautari · साइबर चौतारी</Typography>
            </Stack>
            <Typography fontSize={10.5} color="text.secondary" sx={{ maxWidth: 650, textAlign: { sm: "right" }, lineHeight: 1.6 }}>
              Student project prototype. This site is not a police service or an emergency channel. For immediate danger, contact Nepal Police through official emergency channels.
            </Typography>
          </Stack>
          <Typography fontSize={10.5} color="text.secondary" sx={{ mt: 1.5, textAlign: { xs: "left", sm: "center" } }}>
            Posts, replies, helpful votes and saved items in this prototype stay in this browser. A secure shared backend and trained moderation team are required before public launch.
          </Typography>
        </Box>
      </Container>

      <Drawer anchor="left" open={mobileNav} onClose={() => setMobileNav(false)}>
        {drawerContent}
      </Drawer>

      <Dialog open={openCreate} onClose={handleShareDialogClose} fullWidth maxWidth="sm">
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box sx={{ width: 38, height: 38, borderRadius: 2, bgcolor: "#e7f1f8", color: COLORS.blue, display: "grid", placeItems: "center" }}>
              <MaterialSymbol name="campaign" size={21} />
            </Box>
            <Box>
              <Typography fontSize={19} fontWeight={700}>Share a warning</Typography>
              <Typography fontSize={11} color="text.secondary" fontWeight={400}>Help someone recognise a risky pattern.</Typography>
            </Box>
          </Stack>
        </DialogTitle>
        <Box component="form" onSubmit={handleCreatePost}>
          <DialogContent dividers sx={{ display: "flex", flexDirection: "column", gap: 2, borderColor: COLORS.sage }}>
            <Alert severity="warning" icon={<MaterialSymbol name="privacy_tip" size={20} />}>
              <Typography fontSize={11.5} lineHeight={1.55}>
                Don't include a person's name, phone number, profile handle, account number, address, QR code, password or OTP. Describe the pattern instead.
              </Typography>
            </Alert>
            <TextField
              select
              label="What kind of warning is this?"
              value={form.category}
              onChange={(event) => setForm((previous) => ({ ...previous, category: event.target.value }))}
              fullWidth
            >
              {Object.entries(CATEGORY).map(([value, item]) => <MenuItem key={value} value={value}>{item.label}</MenuItem>)}
            </TextField>
            <TextField
              label="Where did it happen?"
              select
              value={form.platform}
              onChange={(event) => setForm((previous) => ({ ...previous, platform: event.target.value }))}
              fullWidth
            >
              {["WhatsApp", "Facebook / Instagram", "TikTok", "SMS / Phone call", "Email", "Online marketplace", "Website", "Other"].map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
            </TextField>
            <TextField
              label="Give your post a clear title"
              value={form.title}
              onChange={(event) => setForm((previous) => ({ ...previous, title: event.target.value }))}
              inputProps={{ maxLength: 100 }}
              helperText={`${form.title.length}/100`}
              fullWidth
              required
            />
            <TextField
              label="What happened?"
              value={form.story}
              onChange={(event) => setForm((previous) => ({ ...previous, story: event.target.value }))}
              multiline
              minRows={4}
              inputProps={{ maxLength: 1200 }}
              helperText={`${form.story.length}/1200 · Share the message pattern and what made it suspicious.`}
              fullWidth
              required
            />
            <FormControlLabel
              control={<Switch checked={anonymous} onChange={(event) => setAnonymous(event.target.checked)} color="primary" />}
              label={<Box><Typography fontSize={13} fontWeight={600}>Post anonymously</Typography><Typography fontSize={11} color="text.secondary">Your display name will not appear on this post.</Typography></Box>}
              sx={{ alignItems: "flex-start", m: 0, "& .MuiFormControlLabel-label": { pt: 0.2 } }}
            />
            {!anonymous && (
              <TextField
                label="Display name (optional)"
                value={form.displayName}
                onChange={(event) => setForm((previous) => ({ ...previous, displayName: event.target.value }))}
                inputProps={{ maxLength: 32 }}
                fullWidth
              />
            )}
            <Typography fontSize={10.5} color="text.secondary" lineHeight={1.6}>
              Prototype privacy note: anonymous posting here only hides the display name in this browser demo. It is not a secure anonymity system and should not be used for sensitive or identifying information.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleShareDialogClose} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" startIcon={<MaterialSymbol name="send" size={18} />}>Publish to demo feed</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={openSafety} onClose={() => setOpenSafety(false)} fullWidth maxWidth="sm">
        <DialogTitle>Community safety rules</DialogTitle>
        <DialogContent dividers sx={{ borderColor: COLORS.sage }}>
          <Stack spacing={1.7}>
            <InfoRow icon="shield" title="Protect people first" text="Don't post personal information, account identifiers, faces, private messages with identifying details or unredacted screenshots." />
            <InfoRow icon="fact_check" title="Describe what you can verify" text="Separate what you personally saw from what someone else told you. Avoid naming a person or declaring someone guilty." />
            <InfoRow icon="forum" title="Keep replies constructive" text="Offer practical checks and support. Do not threaten, harass, organise confrontations or encourage anyone to contact a suspected scammer." />
            <InfoRow icon="save" title="Preserve evidence privately" text="Keep original messages, transaction records and URLs somewhere secure. Share relevant material with the appropriate bank, platform or authorities." />
            <InfoRow icon="report" title="Use official reporting channels" text="A community post does not replace a police complaint. Use Cyber Bureau instructions for the correct process." />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenSafety(false)} variant="contained">I understand</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openSupport} onClose={() => setOpenSupport(false)} fullWidth maxWidth="sm">
        <DialogTitle>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box sx={{ width: 38, height: 38, borderRadius: 2, bgcolor: "#e7f1f8", color: COLORS.blue, display: "grid", placeItems: "center" }}>
              <MaterialSymbol name="groups" size={21} />
            </Box>
            <Box>
              <Typography fontSize={19} fontWeight={700}>Support circles</Typography>
              <Typography fontSize={11} color="text.secondary" fontWeight={400}>A safer way to learn from similar experiences.</Typography>
            </Box>
          </Stack>
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: COLORS.sage }}>
          <Typography fontSize={13} color="text.secondary" lineHeight={1.75}>
            The planned support circles are small, moderated peer spaces where people can compare scam patterns, organise the information they need and find trusted support. They are not spaces for naming, tracking or confronting suspected scammers.
          </Typography>
          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography fontSize={11.5} lineHeight={1.6}>
              Support-circle sign-up is not connected in this prototype. Don't share contact details or sensitive case information here.
            </Typography>
          </Alert>
          <Typography fontSize={13} fontWeight={700} sx={{ mt: 2, mb: 1 }}>A useful circle would focus on:</Typography>
          <Stack spacing={1.1}>
            <InfoRow icon="groups_2" title="Peer support" text="Listen without blame and help people understand their next steps." />
            <InfoRow icon="folder_copy" title="Evidence organisation" text="Make a private checklist of dates, messages and transaction records." />
            <InfoRow icon="support_agent" title="Trusted referrals" text="Point people to their bank, wallet provider, platform or official reporting channel." />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenSupport(false)} variant="contained">Close</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((previous) => ({ ...previous, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setToast((previous) => ({ ...previous, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
