"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Expense } from "@/types/expense";
import {
  ExportTemplate,
  CloudService,
  ExportHistoryItem,
  AutoBackupConfig,
  ShareableLink,
} from "@/types/cloudExport";
import {
  EXPORT_TEMPLATES,
  CLOUD_SERVICES,
  generateShareableLink,
  exportToCloudService,
  sendEmailExport,
  getExportHistory,
} from "@/lib/cloudExportUtils";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import Input from "./ui/Input";
import Card from "./ui/Card";
import {
  Cloud,
  Mail,
  Clock,
  History,
  Share2,
  Settings,
  Check,
  Crown,
  ExternalLink,
  Copy,
  QrCode,
  Calendar,
  Download,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Zap,
  Link as LinkIcon,
  RefreshCw,
} from "lucide-react";

interface CloudExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

type TabType = "templates" | "integrations" | "share" | "schedule" | "history";

export default function CloudExportModal({
  isOpen,
  onClose,
  expenses,
}: CloudExportModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("templates");
  const [selectedTemplate, setSelectedTemplate] =
    useState<ExportTemplate>("tax-report");
  const [selectedService, setSelectedService] =
    useState<CloudService>("google-sheets");
  const [email, setEmail] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [shareableLink, setShareableLink] = useState<ShareableLink | null>(
    null,
  );
  const [generatingLink, setGeneratingLink] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [exportHistory] = useState<ExportHistoryItem[]>(getExportHistory());
  const [autoBackup, setAutoBackup] = useState<AutoBackupConfig>({
    enabled: false,
    frequency: "monthly",
    template: "monthly-summary",
    service: "google-sheets",
  });

  const tabs = [
    {
      id: "templates" as TabType,
      label: "Templates",
      icon: Download,
      description: "Choose export format",
    },
    {
      id: "integrations" as TabType,
      label: "Integrations",
      icon: Cloud,
      description: "Connect services",
    },
    {
      id: "share" as TabType,
      label: "Share",
      icon: Share2,
      description: "Generate links",
    },
    {
      id: "schedule" as TabType,
      label: "Auto-Backup",
      icon: Clock,
      description: "Schedule exports",
    },
    {
      id: "history" as TabType,
      label: "History",
      icon: History,
      description: "Past exports",
    },
  ];

  const handleExportToService = async () => {
    setIsProcessing(true);
    setExportError(null);
    setExportSuccess(false);

    try {
      if (selectedService === "email") {
        if (!email) {
          throw new Error("Please enter an email address");
        }
        await sendEmailExport(expenses, selectedTemplate, email);
      } else {
        await exportToCloudService(expenses, selectedTemplate, selectedService);
      }

      setExportSuccess(true);
      setTimeout(() => {
        setExportSuccess(false);
      }, 3000);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "Export failed");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateLink = async () => {
    setGeneratingLink(true);
    try {
      const link = await generateShareableLink(expenses, selectedTemplate);
      setShareableLink(link);
    } catch (error) {
      setExportError("Failed to generate shareable link");
    } finally {
      setGeneratingLink(false);
    }
  };

  const handleCopyLink = () => {
    if (shareableLink) {
      navigator.clipboard.writeText(shareableLink.url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const selectedTemplateConfig = EXPORT_TEMPLATES.find(
    (t) => t.id === selectedTemplate,
  );
  const selectedServiceConfig = CLOUD_SERVICES.find(
    (s) => s.id === selectedService,
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cloud Export & Sync"
      size="large"
    >
      <div className="space-y-6">
        {/* Tabs Navigation */}
        <div className="flex gap-2 border-b border-gray-200 pb-3 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-primary-600 text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {/* TEMPLATES TAB */}
          {activeTab === "templates" && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-bold text-gray-900">
                    Export Templates
                  </h3>
                  <span className="text-xs text-gray-500">
                    {expenses.length} records
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Choose a pre-configured template optimized for specific use
                  cases
                </p>

                <div className="grid grid-cols-2 gap-3">
                  {EXPORT_TEMPLATES.map((template) => {
                    const isSelected = selectedTemplate === template.id;
                    return (
                      <button
                        key={template.id}
                        onClick={() => setSelectedTemplate(template.id)}
                        className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                          isSelected
                            ? "border-primary-600 bg-primary-50 shadow-md"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        {template.popular && (
                          <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full shadow-md flex items-center gap-1">
                            <Zap size={10} />
                            Popular
                          </div>
                        )}
                        <div className="flex items-start gap-3">
                          <div className="text-3xl">{template.icon}</div>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-gray-900 text-sm mb-1">
                              {template.name}
                            </div>
                            <div className="text-xs text-gray-600 mb-2">
                              {template.description}
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {template.useCases.slice(0, 2).map((useCase) => (
                                <span
                                  key={useCase}
                                  className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-600"
                                >
                                  {useCase}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        {isSelected && (
                          <div className="absolute top-3 right-3">
                            <CheckCircle2
                              size={20}
                              className="text-primary-600"
                            />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Template Details */}
              {selectedTemplateConfig && (
                <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {selectedTemplateConfig.icon}
                      </span>
                      <div>
                        <div className="font-bold text-gray-900">
                          {selectedTemplateConfig.name}
                        </div>
                        <div className="text-xs text-gray-600">
                          {selectedTemplateConfig.description}
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-gray-700 mb-1">
                        Included Fields:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {selectedTemplateConfig.includedFields.map((field) => (
                          <span
                            key={field}
                            className="text-xs px-2 py-1 bg-white rounded-md text-gray-700 border border-gray-200"
                          >
                            {field}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              <Button
                variant="primary"
                onClick={() => setActiveTab("integrations")}
                className="w-full flex items-center justify-center gap-2"
              >
                Continue to Export Options
                <ExternalLink size={16} />
              </Button>
            </div>
          )}

          {/* INTEGRATIONS TAB */}
          {activeTab === "integrations" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Cloud Integrations
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Connect your favorite services for seamless data export
                </p>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  {CLOUD_SERVICES.map((service) => {
                    const isSelected = selectedService === service.id;
                    return (
                      <button
                        key={service.id}
                        onClick={() => setSelectedService(service.id)}
                        className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                          isSelected
                            ? "border-primary-600 bg-primary-50 shadow-md"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        {service.premium && (
                          <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md flex items-center gap-1">
                            <Crown size={10} />
                            Pro
                          </div>
                        )}
                        <div className="flex items-start gap-3">
                          <div className="text-3xl">{service.icon}</div>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-gray-900 text-sm mb-1">
                              {service.name}
                            </div>
                            <div className="text-xs text-gray-600 mb-2">
                              {service.description}
                            </div>
                            {service.connected ? (
                              <div className="flex items-center gap-1 text-xs text-green-600">
                                <Check size={12} />
                                Connected
                              </div>
                            ) : (
                              <div className="text-xs text-gray-500">
                                Not connected
                              </div>
                            )}
                          </div>
                        </div>
                        {isSelected && (
                          <div className="absolute top-3 right-3">
                            <CheckCircle2
                              size={20}
                              className="text-primary-600"
                            />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Service-specific options */}
                {selectedService === "email" && (
                  <Card className="bg-blue-50 border-blue-200">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-blue-900 font-semibold">
                        <Mail size={18} />
                        Email Export
                      </div>
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter email address"
                        className="bg-white"
                      />
                      <div className="text-xs text-blue-700">
                        📬 We&apos;ll send the{" "}
                        <strong>{selectedTemplateConfig?.name}</strong> report
                        to this address
                      </div>
                    </div>
                  </Card>
                )}

                {selectedService === "google-sheets" && (
                  <Card className="bg-green-50 border-green-200">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-green-900 font-semibold">
                        <span className="text-xl">📊</span>
                        Google Sheets Export
                      </div>
                      <div className="text-sm text-green-700">
                        <div className="mb-2">
                          ✨ <strong>Live Sync:</strong> Changes automatically
                          sync to your sheet
                        </div>
                        <div>
                          📊 <strong>Smart Formatting:</strong> Includes charts
                          and pivot tables
                        </div>
                      </div>
                      {!selectedServiceConfig?.connected && (
                        <Button variant="secondary" className="w-full text-sm">
                          <ExternalLink size={14} className="mr-2" />
                          Connect Google Account
                        </Button>
                      )}
                    </div>
                  </Card>
                )}

                {selectedServiceConfig?.premium && (
                  <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300">
                    <div className="flex items-center gap-3">
                      <Crown size={24} className="text-yellow-600" />
                      <div>
                        <div className="font-bold text-gray-900">
                          Premium Feature
                        </div>
                        <div className="text-sm text-gray-700">
                          Upgrade to Pro to unlock {selectedServiceConfig.name}{" "}
                          integration
                        </div>
                      </div>
                      <Button
                        variant="primary"
                        className="ml-auto bg-gradient-to-r from-yellow-400 to-orange-400 border-none"
                      >
                        Upgrade
                      </Button>
                    </div>
                  </Card>
                )}
              </div>

              {/* Success/Error Messages */}
              {exportSuccess && (
                <Card className="bg-green-50 border-green-200">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 size={24} className="text-green-600" />
                    <div>
                      <div className="font-bold text-green-900">
                        Export Successful!
                      </div>
                      <div className="text-sm text-green-700">
                        Your data has been exported to{" "}
                        {selectedServiceConfig?.name}
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {exportError && (
                <Card className="bg-red-50 border-red-200">
                  <div className="flex items-center gap-3">
                    <AlertCircle size={24} className="text-red-600" />
                    <div className="text-sm text-red-700">{exportError}</div>
                  </div>
                </Card>
              )}

              <Button
                variant="primary"
                onClick={handleExportToService}
                disabled={
                  isProcessing ||
                  (selectedService === "email" && !email) ||
                  (selectedServiceConfig?.premium &&
                    !selectedServiceConfig.connected)
                }
                className="w-full flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Cloud size={18} />
                    Export to {selectedServiceConfig?.name}
                  </>
                )}
              </Button>
            </div>
          )}

          {/* SHARE TAB */}
          {activeTab === "share" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Share Your Data
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Generate secure, time-limited links to share your expense data
                </p>

                <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-white rounded-lg">
                        <Share2 size={24} className="text-purple-600" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900">
                          Shareable Link
                        </div>
                        <div className="text-sm text-gray-600">
                          Anyone with the link can view (expires in 7 days)
                        </div>
                      </div>
                    </div>

                    {!shareableLink ? (
                      <Button
                        variant="primary"
                        onClick={handleGenerateLink}
                        disabled={generatingLink}
                        className="w-full flex items-center justify-center gap-2"
                      >
                        {generatingLink ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            Generating Link...
                          </>
                        ) : (
                          <>
                            <LinkIcon size={18} />
                            Generate Shareable Link
                          </>
                        )}
                      </Button>
                    ) : (
                      <div className="space-y-3">
                        <div className="p-3 bg-white rounded-lg border border-gray-200">
                          <div className="flex items-center gap-2 mb-2">
                            <LinkIcon size={16} className="text-gray-600" />
                            <span className="text-xs font-semibold text-gray-700">
                              Your Shareable Link
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <code className="flex-1 text-sm text-primary-600 break-all bg-gray-50 p-2 rounded">
                              {shareableLink.url}
                            </code>
                            <Button
                              variant="secondary"
                              onClick={handleCopyLink}
                              className="flex-shrink-0"
                            >
                              {copiedLink ? (
                                <Check size={16} />
                              ) : (
                                <Copy size={16} />
                              )}
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-white rounded-lg border border-gray-200 text-center">
                            <div className="text-xs text-gray-600 mb-1">
                              Access Count
                            </div>
                            <div className="text-2xl font-bold text-gray-900">
                              {shareableLink.accessCount}
                            </div>
                          </div>
                          <div className="p-3 bg-white rounded-lg border border-gray-200 text-center">
                            <div className="text-xs text-gray-600 mb-1">
                              Expires In
                            </div>
                            <div className="text-2xl font-bold text-gray-900">
                              7d
                            </div>
                          </div>
                        </div>

                        <div className="text-center">
                          <div className="text-xs font-semibold text-gray-700 mb-2">
                            <QrCode size={16} className="inline mr-1" />
                            QR Code
                          </div>
                          <div className="inline-block p-3 bg-white rounded-lg border-2 border-gray-200">
                            <Image
                              src={shareableLink.qrCode}
                              alt="QR Code"
                              width={160}
                              height={160}
                              className="w-40 h-40"
                            />
                          </div>
                          <div className="text-xs text-gray-500 mt-2">
                            Scan to open link on mobile
                          </div>
                        </div>

                        <Button
                          variant="secondary"
                          onClick={() => setShareableLink(null)}
                          className="w-full"
                        >
                          Generate New Link
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>

                <Card className="bg-blue-50 border-blue-200">
                  <div className="space-y-2">
                    <div className="font-semibold text-blue-900 text-sm">
                      🔒 Security Features
                    </div>
                    <ul className="text-xs text-blue-700 space-y-1 ml-4">
                      <li>• Links expire automatically after 7 days</li>
                      <li>• Read-only access (no editing)</li>
                      <li>• Track who accesses your data</li>
                      <li>• Revoke access anytime</li>
                    </ul>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* SCHEDULE TAB */}
          {activeTab === "schedule" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Automatic Backups
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Schedule recurring exports to keep your data safe and synced
                </p>

                <Card
                  className={`border-2 transition-all ${
                    autoBackup.enabled
                      ? "bg-green-50 border-green-500"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-lg ${
                          autoBackup.enabled ? "bg-green-500" : "bg-gray-300"
                        }`}
                      >
                        <RefreshCw
                          size={20}
                          className={
                            autoBackup.enabled ? "text-white" : "text-gray-600"
                          }
                        />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900">
                          Auto-Backup Status
                        </div>
                        <div className="text-sm text-gray-600">
                          {autoBackup.enabled ? "Active" : "Inactive"}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        setAutoBackup({
                          ...autoBackup,
                          enabled: !autoBackup.enabled,
                        })
                      }
                      className={`relative w-14 h-7 rounded-full transition-colors ${
                        autoBackup.enabled ? "bg-green-500" : "bg-gray-300"
                      }`}
                    >
                      <div
                        className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                          autoBackup.enabled ? "translate-x-7" : ""
                        }`}
                      />
                    </button>
                  </div>

                  {autoBackup.enabled && (
                    <div className="space-y-3 pt-3 border-t border-green-200">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Frequency
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                          {(
                            ["daily", "weekly", "monthly", "quarterly"] as const
                          ).map((freq) => (
                            <button
                              key={freq}
                              onClick={() =>
                                setAutoBackup({
                                  ...autoBackup,
                                  frequency: freq,
                                })
                              }
                              className={`px-3 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                                autoBackup.frequency === freq
                                  ? "bg-primary-600 text-white"
                                  : "bg-white text-gray-700 border border-gray-200 hover:border-gray-300"
                              }`}
                            >
                              {freq}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Template
                        </label>
                        <select
                          value={autoBackup.template}
                          onChange={(e) =>
                            setAutoBackup({
                              ...autoBackup,
                              template: e.target.value as any,
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                        >
                          {EXPORT_TEMPLATES.map((template) => (
                            <option key={template.id} value={template.id}>
                              {template.icon} {template.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Destination
                        </label>
                        <select
                          value={autoBackup.service}
                          onChange={(e) =>
                            setAutoBackup({
                              ...autoBackup,
                              service: e.target.value as any,
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                        >
                          {CLOUD_SERVICES.map((service) => (
                            <option key={service.id} value={service.id}>
                              {service.icon} {service.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="pt-3 border-t border-green-200">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Next backup:</span>
                          <span className="font-semibold text-gray-900">
                            Tomorrow at 9:00 AM
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>

                <Card className="bg-purple-50 border-purple-200">
                  <div className="space-y-2">
                    <div className="font-semibold text-purple-900 text-sm flex items-center gap-2">
                      <Zap size={16} />
                      Smart Backup Features
                    </div>
                    <ul className="text-xs text-purple-700 space-y-1 ml-4">
                      <li>• Automatic versioning and history</li>
                      <li>• Incremental backups save storage</li>
                      <li>• Email notifications on completion</li>
                      <li>• Pause anytime without losing settings</li>
                    </ul>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* HISTORY TAB */}
          {activeTab === "history" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Export History
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Track all your previous exports and downloads
                </p>

                <div className="space-y-2">
                  {exportHistory.map((item) => {
                    const template = EXPORT_TEMPLATES.find(
                      (t) => t.id === item.template,
                    );
                    const service = CLOUD_SERVICES.find(
                      (s) => s.id === item.service,
                    );

                    return (
                      <Card
                        key={item.id}
                        className="hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">
                            {template?.icon || "📄"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="font-semibold text-gray-900 text-sm">
                                {template?.name}
                              </div>
                              <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
                                {item.status}
                              </span>
                            </div>
                            <div className="text-xs text-gray-600">
                              {new Date(item.timestamp).toLocaleString()} •{" "}
                              {item.recordCount} records
                              {item.fileSize && ` • ${item.fileSize}`}
                              {item.recipient && ` • ${item.recipient}`}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <div className="text-xl">
                              {service?.icon || "💾"}
                            </div>
                            <div className="text-xs text-gray-500">
                              {service?.name || "Download"}
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>

                <Button variant="secondary" className="w-full text-sm">
                  <History size={16} className="mr-2" />
                  View All History
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
