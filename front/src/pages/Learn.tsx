import { HelpCircle, AlertCircle, Shield, Repeat, Users, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

const Learn = () => {
  const faqs = [
    {
      question: "What is a savings circle (ROSCA)?",
      answer: "A Rotating Savings and Credit Association (ROSCA) is a group of individuals who agree to meet regularly and contribute to a fund. Each round, one member receives the full pooled amount. This continues until everyone has received their turn. Massa Circles automates this process using blockchain technology.",
    },
    {
      question: "How do Massa Circles work?",
      answer: "1) A circle creator sets up the parameters (members, contribution amount, frequency). 2) All members deposit their contribution each round. 3) The smart contract automatically pays one member per round using Massa's Autonomous Smart Contracts. 4) The process repeats until everyone has received their payout.",
    },
    {
      question: "What happens if someone doesn't pay?",
      answer: "If a member misses a payment, the smart contract can enforce penalties or pause the circle until the issue is resolved. The specific rules are defined when the circle is created and are transparent to all members.",
    },
    {
      question: "How does automation work on Massa?",
      answer: "Massa's Autonomous Smart Contracts (ASC) use deferred calls to schedule future executions directly in the blockchain. This means payouts happen automatically at the scheduled time without requiring any external triggers, bots, or servers.",
    },
    {
      question: "Are my funds safe?",
      answer: "Your funds are secured by Massa's blockchain and smart contract code. All transactions are transparent and verifiable on-chain. The smart contract cannot be modified after deployment, ensuring that the rules remain consistent and fair.",
    },
    {
      question: "What fees are involved?",
      answer: "There are network transaction fees for deploying the circle smart contract and for each deposit/payout transaction. These fees go to Massa validators, not to Massa Circles. The exact amount depends on network conditions.",
    },
    {
      question: "Can I leave a circle early?",
      answer: "The rules for early exit are defined when the circle is created. Some circles may allow it with penalties, while others may require completion. Always review the circle's terms before joining.",
    },
    {
      question: "How is the payout order determined?",
      answer: "The payout order can be determined in several ways: randomly assigned when the circle starts, chosen by the circle creator, or determined by member agreement. The order is transparent and recorded in the smart contract.",
    },
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-2">Learn & Help</h1>
        <p className="text-lg text-muted-foreground">
          Everything you need to know about Massa Circles
        </p>
      </div>

      {/* Diagram Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 glass-card text-center hover:shadow-glow transition-all duration-300">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Users className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Community Driven</h3>
          <p className="text-sm text-muted-foreground">
            Form trusted circles with friends, family, or community members
          </p>
        </Card>

        <Card className="p-6 glass-card text-center hover:shadow-glow transition-all duration-300">
          <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-4">
            <Repeat className="h-8 w-8 text-secondary" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Automated Execution</h3>
          <p className="text-sm text-muted-foreground">
            Smart contracts handle all deposits and payouts automatically
          </p>
        </Card>

        <Card className="p-6 glass-card text-center hover:shadow-glow transition-all duration-300">
          <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-success" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Transparent & Fair</h3>
          <p className="text-sm text-muted-foreground">
            All rules are enforced by code and visible on the blockchain
          </p>
        </Card>
      </div>

      {/* How It Works Diagram */}
      <Card className="p-8 glass-card">
        <h2 className="text-2xl font-bold mb-6 text-center">How a Circle Works</h2>
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-lg font-bold text-primary">1</span>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Create & Invite</h4>
              <p className="text-sm text-muted-foreground">
                The creator sets up the circle parameters (contribution amount, frequency, members) and invites participants.
              </p>
            </div>
          </div>

          <div className="ml-5 border-l-2 border-border h-8" />

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-lg font-bold text-primary">2</span>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Everyone Deposits</h4>
              <p className="text-sm text-muted-foreground">
                Each round, all members contribute their share to the pool. The smart contract verifies all deposits.
              </p>
            </div>
          </div>

          <div className="ml-5 border-l-2 border-border h-8" />

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-lg font-bold text-primary">3</span>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Automatic Payout</h4>
              <p className="text-sm text-muted-foreground">
                The contract automatically sends the pooled amount to the designated member for this round.
              </p>
            </div>
          </div>

          <div className="ml-5 border-l-2 border-border h-8" />

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-lg font-bold text-primary">4</span>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Repeat & Complete</h4>
              <p className="text-sm text-muted-foreground">
                The process repeats each round until all members have received their payout once.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* FAQ Section */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`} className="border border-border rounded-lg px-6 glass-card">
              <AccordionTrigger className="text-left hover:no-underline">
                <div className="flex items-center gap-3">
                  <HelpCircle className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="font-semibold">{faq.question}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pt-2 pb-4 pl-11">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      {/* Resources */}
      <Card className="p-6 glass-card">
        <h2 className="text-xl font-semibold mb-4">Additional Resources</h2>
        <div className="space-y-3">
          <Button variant="outline" className="w-full justify-between">
            Massa Documentation
            <ExternalLink className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="w-full justify-between">
            Autonomous Smart Contracts Guide
            <ExternalLink className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="w-full justify-between">
            Community Discord
            <ExternalLink className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="w-full justify-between">
            ROSCA Basics
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>
      </Card>

      {/* Support Card */}
      <Card className="p-8 glass-card text-center bg-primary/5 border-primary/20">
        <AlertCircle className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">Need More Help?</h3>
        <p className="text-muted-foreground mb-6">
          Can't find what you're looking for? Reach out to our support team.
        </p>
        <Button variant="outline">Contact Support</Button>
      </Card>
    </div>
  );
};

export default Learn;
