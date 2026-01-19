import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  Layers,
  Type,
  Image,
  CheckCircle,
  Clock,
  TrendingUp,
  ExternalLink,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Spinner } from "../components/ui/Spinner";
import { dashboardApi } from "../lib/api";
import { formatDate, truncate } from "../lib/utils";
import { Link } from "react-router-dom";

const Dashboard: React.FC = () => {
  const {
    data: stats,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["dashboardStats"],
    queryFn: () => dashboardApi.getStats(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 text-red-700 rounded-lg">
        <p>Error loading dashboard data. Please try again.</p>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Documents",
      value: stats?.totalDocuments || 0,
      icon: FileText,
      color: "bg-blue-500",
      change: "+12%",
      link: "/documents",
    },
    {
      title: "Published",
      value: stats?.publishedDocuments || 0,
      icon: CheckCircle,
      color: "bg-green-500",
      change: "+5%",
      link: "/documents?status=published",
    },
    {
      title: "Drafts",
      value: stats?.draftDocuments || 0,
      icon: Clock,
      color: "bg-yellow-500",
      change: "+3",
      link: "/documents?status=draft",
    },
    {
      title: "Content Types",
      value: stats?.totalContentTypes || 0,
      icon: Type,
      color: "bg-purple-500",
      change: "+2",
      link: "/content-types",
    },
    {
      title: "Slices",
      value: stats?.totalSlices || 0,
      icon: Layers,
      color: "bg-pink-500",
      change: "+4",
      link: "/slices",
    },
    {
      title: "Assets",
      value: stats?.totalAssets || 0,
      icon: Image,
      color: "bg-indigo-500",
      change: "+8",
      link: "/assets",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome to your CMS admin panel. Here's what's happening with your
          content.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link to={stat.link} key={stat.title}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </CardTitle>
                  <div className={`${stat.color} p-2 rounded-lg`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stat.value}</div>
                  <div className="flex items-center text-sm text-gray-500 mt-2">
                    <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                    <span>{stat.change} from last month</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Recent Documents */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Documents</CardTitle>
            <Button variant="outline" size="sm">
              <Link to="/documents">
                View All
                <ExternalLink className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.recentDocuments?.length > 0 ? (
              stats.recentDocuments.map((doc: any) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <FileText className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <Link
                        to={`/documents/${doc.uid}/edit`}
                        className="font-medium text-gray-900 hover:text-primary"
                      >
                        {truncate(doc.title, 50)}
                      </Link>
                      <p className="text-sm text-gray-500">
                        {doc.contentType} • {formatDate(doc.updatedAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge
                      variant={
                        doc.status === "published" ? "success" : "warning"
                      }
                    >
                      {doc.status}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <Link to={`/documents/${doc.uid}/edit`}>Edit</Link>
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                <p>No documents yet</p>
                <Button className="mt-4">
                  <Link to="/documents/new">Create Your First Document</Link>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button className="h-auto py-4 flex flex-col items-center justify-center">
              <Link to="/documents/new">
                <FileText className="h-8 w-8 mb-2" />
                <span>New Document</span>
              </Link>
            </Button>

            <Button
              className="h-auto py-4 flex flex-col items-center justify-center"
              variant="outline"
            >
              <Link to="/content-types/new">
                <Type className="h-8 w-8 mb-2" />
                <span>New Content Type</span>
              </Link>
            </Button>

            <Button
              className="h-auto py-4 flex flex-col items-center justify-center"
              variant="outline"
            >
              <Link to="/slices/new">
                <Layers className="h-8 w-8 mb-2" />
                <span>New Slice</span>
              </Link>
            </Button>

            <Button
              className="h-auto py-4 flex flex-col items-center justify-center"
              variant="outline"
            >
              <Link to="/assets">
                <Image className="h-8 w-8 mb-2" />
                <span>Upload Asset</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
