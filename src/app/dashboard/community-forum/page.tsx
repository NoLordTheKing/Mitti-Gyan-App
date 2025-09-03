"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageSquare, ThumbsUp, PenSquare } from "lucide-react";

const posts = [
  {
    id: 1,
    author: "Rajesh Kumar",
    avatar: "/avatars/01.png",
    fallback: "RK",
    time: "2 hours ago",
    content: "My wheat crop is showing yellow leaves. What could be the reason? I have already applied urea.",
    likes: 12,
    comments: 4,
  },
  {
    id: 2,
    author: "Sunita Devi",
    avatar: "/avatars/02.png",
    fallback: "SD",
    time: "5 hours ago",
    content: "Looking for buyers for organic tomatoes in the Karnal area. Please connect if interested.",
    likes: 34,
    comments: 11,
  },
  {
    id: 3,
    author: "Amit Singh",
    avatar: "/avatars/03.png",
    fallback: "AS",
    time: "1 day ago",
    content: "Has anyone tried the new PUSA-1718 basmati variety? How is the yield compared to 1121?",
    likes: 25,
    comments: 8,
  },
];

export default function CommunityForumPage() {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Community Forum</CardTitle>
          <CardDescription>Connect with other farmers, ask questions, and share your knowledge.</CardDescription>
        </CardHeader>
        <CardContent>
           <div className="flex w-full items-center space-x-2">
            <Avatar>
                <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <Input type="text" placeholder="Start a new discussion..." className="flex-1" />
            <Button><PenSquare className="mr-2"/> Create Post</Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {posts.map((post) => (
          <Card key={post.id}>
            <CardHeader className="pb-4">
              <div className="flex items-start gap-4">
                <Avatar>
                  <AvatarImage src={post.avatar} alt={post.author} />
                  <AvatarFallback>{post.fallback}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{post.author}</p>
                  <p className="text-sm text-muted-foreground">{post.time}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{post.content}</p>
            </CardContent>
            <CardFooter className="flex gap-4 border-t pt-4">
                <Button variant="ghost" size="sm" className="flex items-center gap-1">
                    <ThumbsUp size={16} />
                    <span>{post.likes} Likes</span>
                </Button>
                <Button variant="ghost" size="sm" className="flex items-center gap-1">
                    <MessageSquare size={16} />
                    <span>{post.comments} Comments</span>
                </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
