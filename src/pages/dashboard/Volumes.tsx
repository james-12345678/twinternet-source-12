import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  FileText,
  Image,
  Mic,
  Calendar,
  Search,
  Filter,
  MoreVertical,
} from "lucide-react";

const Volumes = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  const entries = [
    {
      id: 1,
      title: "Childhood Memory",
      type: "text",
      content: "Today I shared my happiest childhood memory about...",
      date: "2024-01-15",
      points: 50,
    },
    {
      id: 2,
      title: "Voice Note",
      type: "audio",
      content: "Recorded thoughts about career goals",
      date: "2024-01-14",
      points: 30,
    },
    {
      id: 3,
      title: "Family Photo",
      type: "image",
      content: "Shared a photo from last summer vacation",
      date: "2024-01-13",
      points: 25,
    },
    {
      id: 4,
      title: "Personal Reflection",
      type: "text",
      content: "Reflected on my values and what matters most...",
      date: "2024-01-12",
      points: 75,
    },
    {
      id: 5,
      title: "Dream Journal",
      type: "text",
      content: "Wrote about my aspirations for the future...",
      date: "2024-01-11",
      points: 60,
    },
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "text":
        return <FileText className="h-4 w-4" />;
      case "image":
        return <Image className="h-4 w-4" />;
      case "audio":
        return <Mic className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "text":
        return "text-electric-teal";
      case "image":
        return "text-neural-blue";
      case "audio":
        return "text-cyber-blue";
      default:
        return "text-ai-accent";
    }
  };

  const filteredEntries = entries.filter((entry) => {
    const matchesSearch = entry.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === "all" || entry.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-3 sm:space-y-4 mobile-scroll-safe">
      <div className="mb-3 sm:mb-4">
        <h1 className="text-sm sm:text-base font-semibold mb-1 bg-gradient-to-r from-electric-teal to-cyber-blue bg-clip-text text-transparent">
          Your Volumes
        </h1>
        <p className="text-xs text-gray-800 dark:text-gray-100 font-medium">
          Your personal library of shared memories and experiences
        </p>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-4 sm:mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-foreground/80" />
          <Input
            placeholder="Search your entries..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          <Button
            variant={filterType === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterType("all")}
          >
            All
          </Button>
          <Button
            variant={filterType === "text" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterType("text")}
          >
            Text
          </Button>
          <Button
            variant={filterType === "image" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterType("image")}
          >
            Images
          </Button>
          <Button
            variant={filterType === "audio" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterType("audio")}
          >
            Audio
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <Card className="bg-gradient-to-br from-electric-teal/12 to-neural-blue/12 border-electric-teal/30 shadow-md">
          <CardContent className="p-4 text-center">
            <div className="text-base font-bold text-electric-teal">
              {entries.length}
            </div>
            <div className="text-xs text-gray-900 dark:text-white font-semibold">
              Total Entries
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-electric-teal/12 to-neural-blue/12 border-electric-teal/30 shadow-md">
          <CardContent className="p-4 text-center">
            <div className="text-base font-bold text-electric-teal">
              {entries.filter((e) => e.type === "text").length}
            </div>
            <div className="text-xs text-gray-900 dark:text-white font-semibold">
              Text
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-neural-blue/12 to-cyber-blue/12 border-neural-blue/30 shadow-md">
          <CardContent className="p-4 text-center">
            <div className="text-base font-bold text-neural-blue">
              {entries.filter((e) => e.type === "image").length}
            </div>
            <div className="text-xs text-gray-900 dark:text-white font-semibold">
              Images
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-cyber-blue/12 to-ai-accent/12 border-cyber-blue/30 shadow-md">
          <CardContent className="p-4 text-center">
            <div className="text-base font-bold text-cyber-blue">
              {entries.filter((e) => e.type === "audio").length}
            </div>
            <div className="text-xs text-gray-900 dark:text-white font-semibold">
              Audio
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Entries List */}
      <div className="space-y-4">
        {filteredEntries.map((entry) => (
          <Card
            key={entry.id}
            className="hover:shadow-lg hover:shadow-electric-teal/20 transition-all duration-300 hover:border-electric-teal/30 bg-gradient-to-br from-white to-neural-blue/8 border-electric-teal/20 shadow-sm"
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className={`${getTypeColor(entry.type)} mt-1`}>
                    {getTypeIcon(entry.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-xs">{entry.title}</h3>
                      <Badge variant="outline" className="text-xs">
                        {entry.type}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-800 dark:text-gray-200 mb-2 font-medium">
                      {entry.content}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-800 dark:text-gray-200 font-medium">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(entry.date).toLocaleDateString()}
                      </div>
                      <span className="text-electric-teal font-semibold">
                        +{entry.points} pts
                      </span>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredEntries.length === 0 && (
        <div className="text-center py-8">
          <p className="text-foreground/80">No entries found</p>
        </div>
      )}
    </div>
  );
};

export default Volumes;
