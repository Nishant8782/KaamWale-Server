import Post from "../models/postModel.js";
import User from "../models/userModel.js";

export const createPost = async (req, res) => {
  try {
    console.log("=== CREATE POST ===");
    console.log("Files:", req.files);
    console.log("Body:", req.body);

    // Validation
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: "Please upload at least one media file" 
      });
    }

    const { caption, hashtags, location } = req.body;
    const userId = req.user.id;

    // Media array with Cloudinary URLs
    const mediaArray = req.files.map((file) => ({
      url: file.path, // Cloudinary secure URL
      publicId: file.filename, // Cloudinary public_id
      type: file.mimetype.startsWith("video") ? "video" : "image",
    }));

    // Parse hashtags
    const hashtagsArray = hashtags 
      ? (typeof hashtags === 'string' ? hashtags.split(',').map(tag => tag.trim()) : hashtags)
      : [];

    // Create post in database
    const post = await Post.create({
      user: userId,
      caption: caption || "",
      hashtags: hashtagsArray,
      location: location || "",
      media: mediaArray,
    });

    // Populate user details
    await post.populate('user', 'username avatar');

    res.status(201).json({ 
      success: true, 
      message: "Post created successfully",
      post 
    });
    
  } catch (err) {
    console.error("POST ERROR:", err);
    res.status(500).json({ 
      success: false, 
      message: err.message 
    });
  }
};


export const getReels = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 10);
    const userId = req.user.id;

    // Get user's following list + own id
    const user = await User.findById(userId).select("following").lean();
    const following = Array.isArray(user?.following) ? user.following.map(String) : [];
    const authors = [...new Set([...following, String(userId)])];

    // Fetch only video posts
    const reels = await Post.find({ 
      user: { $in: authors },
      media: { $elemMatch: { type: "video" } }
    })
      .populate("user", "username profilePic")
      .populate("comments.user", "username profilePic")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const total = await Post.countDocuments({
      user: { $in: authors },
      media: { $elemMatch: { type: "video" } }
    });

    res.json({
      success: true,
      page,
      limit,
      total,
      reels,
    });
  } catch (err) {
    console.error("GET REELS ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const likePost = async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (post.likes.includes(req.user.id)) {
    post.likes.pull(req.user.id);
  } else {
    post.likes.push(req.user.id);
  }

  await post.save();
  res.json({ success: true, likes: post.likes.length });
};


export const addComment = async (req, res) => {
  const { comment } = req.body;

  const post = await Post.findById(req.params.id);

  post.comments.push({
    user: req.user.id,
    comment,
  });

  await post.save();
  res.json({ success: true, comments: post.comments });
};

// Record watch time for a post (video/reel). Client should send `watchedMs` (milliseconds)
export const recordWatch = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;

    // Accept multiple forms: watchedMs (number or numeric string), watchedSeconds/watchedSec/watched (seconds)
    const body = req.body || {};
    const query = req.query || {};

    let watchedMs = undefined;

    // Priority: explicit watchedMs in body -> query
    if (body.watchedMs !== undefined) watchedMs = body.watchedMs;
    else if (query.watchedMs !== undefined) watchedMs = query.watchedMs;

    // If watchedMs provided as string, try to coerce
    if (watchedMs !== undefined) {
      watchedMs = Number(watchedMs);
    } else {
      // Try seconds variants (body -> query)
      const secondsVal = body.watchedSeconds ?? body.watchedSec ?? body.watched ?? query.watchedSeconds ?? query.watchedSec ?? query.watched;
      if (secondsVal !== undefined) {
        const secs = Number(secondsVal);
        if (!isNaN(secs)) watchedMs = Math.round(secs * 1000);
      }
    }

    if (!postId) return res.status(400).json({ success: false, message: 'Post id required' });
    if (watchedMs === undefined || watchedMs === null || isNaN(watchedMs) || watchedMs <= 0) {
      return res.status(400).json({ success: false, message: 'watchedMs must be a positive number (milliseconds) or provide watchedSeconds' });
    }

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    // Find existing watch stat for this user
    const idx = post.watchStats ? post.watchStats.findIndex((s) => String(s.user) === String(userId)) : -1;

    if (idx >= 0) {
      post.watchStats[idx].totalWatchMs = (post.watchStats[idx].totalWatchMs || 0) + watchedMs;
      post.watchStats[idx].sessions = (post.watchStats[idx].sessions || 0) + 1;
      post.watchStats[idx].lastWatchedAt = new Date();
    } else {
      post.watchStats = post.watchStats || [];
      post.watchStats.push({ user: userId, totalWatchMs: watchedMs, sessions: 1, lastWatchedAt: new Date() });
    }

    await post.save();

    const updated = post.watchStats.find((s) => String(s.user) === String(userId));
    return res.json({ success: true, watch: { totalWatchMs: updated.totalWatchMs, sessions: updated.sessions, lastWatchedAt: updated.lastWatchedAt } });
  } catch (err) {
    console.error('RECORD WATCH ERROR:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getFeed = async (req, res) => {
  try {
    // Pagination params
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 10);

    const userId = req.user.id;
    // Get the user's following list (include user's own id) and seen posts
    const user = await User.findById(userId).select("following seenPosts").lean();
    const following = Array.isArray(user?.following) ? user.following.map(String) : [];
    const seenSet = new Set(Array.isArray(user?.seenPosts) ? user.seenPosts.map(String) : []);
    const authors = [...new Set([...following, String(userId)])];

    // Fetch posts from followed users + self with populated user + comment users
    const posts = await Post.find({ user: { $in: authors } })
      .populate("user", "username profilePic")
      .populate("comments.user", "username profilePic")
      .lean();

    // Exclude posts the user already liked or already saw
    const notLikedOrSeen = posts.filter(
      (p) => {
        const likedByUser = Array.isArray(p.likes) && p.likes.map(String).includes(String(userId));
        const wasSeen = seenSet.has(String(p._id));
        return !likedByUser && !wasSeen;
      }
    );

    // Compute ranking score for these posts
    const now = Date.now();
    const scored = notLikedOrSeen.map((p) => {
      const likesCount = Array.isArray(p.likes) ? p.likes.length : 0;
      const commentsCount = Array.isArray(p.comments) ? p.comments.length : 0;
      const ageHours = Math.max(0, (now - new Date(p.createdAt).getTime()) / (1000 * 60 * 60));
      const score = likesCount * 2 + commentsCount * 1 - ageHours * 0.08;
      const isLiked = false; // we've already filtered liked posts out
      return { ...p, likesCount, commentsCount, ageHours, score, isLiked };
    });

    scored.sort((a, b) => b.score - a.score);

    // Paginate main feed
    const mainTotal = scored.length;
    const start = (page - 1) * limit;
    let paginated = scored.slice(start, start + limit);

    // If we don't have enough posts in the follow-based feed, append recommendations
    if (paginated.length < limit) {
      // Build user's preferred hashtags from posts they've liked or their own posts
      const likedPosts = await Post.find({ likes: userId }).select("hashtags").lean();
      const ownPosts = await Post.find({ user: userId }).select("hashtags").lean();
      const hashtagCounts = {};
      [...likedPosts, ...ownPosts].forEach((p) => {
        (p.hashtags || []).forEach((h) => { hashtagCounts[h] = (hashtagCounts[h] || 0) + 1; });
      });
      const preferredHashtags = Object.keys(hashtagCounts).slice(0, 20);

      // Candidate recommended posts: not from authors, not liked, not seen
      const excludedIds = new Set([
        ...Array.from(seenSet),
        ...posts.map((p) => String(p._id)),
      ]);

      const recQuery = {
        user: { $nin: authors },
        _id: { $nin: Array.from(excludedIds) },
      };

      if (preferredHashtags.length) recQuery.hashtags = { $in: preferredHashtags };

      let recCandidates = await Post.find(recQuery)
        .populate("user", "username profilePic")
        .populate("comments.user", "username profilePic")
        .lean();

      // Remove any posts liked by the user (safety) and compute simple score
      recCandidates = recCandidates.filter((p) => !(Array.isArray(p.likes) && p.likes.map(String).includes(String(userId))));
      const recScored = recCandidates.map((p) => {
        const likesCount = Array.isArray(p.likes) ? p.likes.length : 0;
        const commentsCount = Array.isArray(p.comments) ? p.comments.length : 0;
        const ageHours = Math.max(0, (now - new Date(p.createdAt).getTime()) / (1000 * 60 * 60));
        // Prefer posts with matching hashtags (boost)
        const tagMatchBoost = (p.hashtags || []).reduce((acc, t) => acc + (preferredHashtags.includes(t) ? 2 : 0), 0);
        const score = likesCount * 1.5 + commentsCount * 0.7 + tagMatchBoost - ageHours * 0.05;
        return { ...p, likesCount, commentsCount, ageHours, score, isLiked: false, recommended: true };
      });

      recScored.sort((a, b) => b.score - a.score);

      // Append enough recommendations to reach limit
      const need = limit - paginated.length;
      const toAppend = recScored.slice(0, need);
      paginated = paginated.concat(toAppend);
    }

    // Mark returned posts as seen for this user to avoid repeated surfacing
    try {
      const returnedIds = paginated.map((p) => p._id);
      if (returnedIds.length) {
        await User.findByIdAndUpdate(userId, { $addToSet: { seenPosts: { $each: returnedIds } } });
      }
    } catch (updErr) {
      console.warn("Could not update seenPosts:", updErr.message || updErr);
    }

    res.json({
      success: true,
      page,
      limit,
      total: mainTotal,
      posts: paginated,
    });
  } catch (err) {
    console.error("GET FEED ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
