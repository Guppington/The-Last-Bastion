import { LoreState } from '../types/game';

export interface LoreEntry {
  id: string;
  title: string;
  content: string;
  chapter: number;
  unlockCondition: LoreUnlockCondition;
  isSecret: boolean;
  category: LoreCategory;
}

export interface LoreUnlockCondition {
  type: 'wave' | 'enemy_kills' | 'structures_built' | 'money_earned' | 'special_event';
  value: number;
  description: string;
}

export enum LoreCategory {
  BACKSTORY = 'backstory',
  ENEMY_INTEL = 'enemy_intel',
  TECHNOLOGY = 'technology',
  CHARACTERS = 'characters',
  WORLD_BUILDING = 'world_building',
  TACTICAL_REPORTS = 'tactical_reports'
}

export class LoreSystem {
  private loreDatabase: Map<string, LoreEntry>;
  private unlockedEntries: Set<string> = new Set();

  constructor() {
    this.loreDatabase = this.initializeLoreDatabase();
    // Unlock the intro entry by default
    this.unlockedEntries.add('intro');
  }

  private initializeLoreDatabase(): Map<string, LoreEntry> {
    const lore = new Map<string, LoreEntry>();

    // Chapter 1: The Fall
    lore.set('intro', {
      id: 'intro',
      title: 'The Last Bastion',
      content: `The year is 2157. Humanity's golden age of expansion across the galaxy has come to a catastrophic end. 

The Void Swarm, an ancient alien force of unimaginable malevolence, has swept across human space like a plague of darkness. World after world has fallen to their relentless advance, their populations either consumed or converted into twisted abominations.

You are Commander of the Last Bastion - humanity's final stronghold on the frontier world of Kepler-442b. This fortress represents the last organized resistance against the Swarm. Behind these walls shelter the remnants of human civilization: scientists, engineers, soldiers, and civilians who refuse to surrender to extinction.

The Swarm has found you. Their scouts probe your defenses daily, testing for weaknesses. Soon, the full force of their invasion will descend upon your position. You must hold the line, not just for those within your walls, but for the future of humanity itself.

Every defense you build, every enemy you destroy, every wave you survive brings hope that somewhere, somehow, humanity will find a way to strike back. The fate of our species rests in your hands, Commander.

Welcome to the Last Bastion. Make your stand count.`,
      chapter: 1,
      unlockCondition: { type: 'wave', value: 0, description: 'Available from start' },
      isSecret: false,
      category: LoreCategory.BACKSTORY
    });

    lore.set('first_contact', {
      id: 'first_contact',
      title: 'First Contact Protocol Failure',
      content: `CLASSIFIED TRANSMISSION - TERRA COMMAND
Date: 2154.03.15
From: Deep Space Monitoring Station Omega-7
To: Colonial Defense Network

We've lost contact with the Proxima Centauri colonies. Last transmission was a garbled distress signal mentioning "shadows that move between stars" and "hunger that devours light itself."

Initial investigation teams reported finding empty settlements with no signs of struggle - just... absence. Buildings intact, technology functional, but every living thing simply gone. No bodies, no blood, no evidence of evacuation.

Then the investigation teams stopped reporting in.

Three months later, automated defense satellites detected massive energy signatures moving through the Proxima system. The signatures didn't match any known technology - they seemed to bend space itself, creating pockets of absolute darkness that our sensors couldn't penetrate.

We now know this was our first encounter with what we've designated the "Void Swarm." By the time we understood the threat, it was already too late for seventeen colony worlds.

The enemy doesn't just kill - it consumes. It takes everything: matter, energy, even the quantum information that makes up consciousness itself. Nothing remains but empty space where life once flourished.

We are not fighting for territory or resources. We are fighting for the right to exist.`,
      chapter: 1,
      unlockCondition: { type: 'wave', value: 3, description: 'Survive 3 waves' },
      isSecret: false,
      category: LoreCategory.BACKSTORY
    });

    lore.set('void_swarm_nature', {
      id: 'void_swarm_nature',
      title: 'Understanding the Enemy',
      content: `RESEARCH LOG - DR. ELENA VASQUEZ, XENOBIOLOGY DIVISION
Entry #47 - The Nature of the Void Swarm

After months of studying captured Swarm entities, I've reached a terrifying conclusion: they're not truly alive in any sense we understand. They're something far worse - they're entropy given form.

The Swarm entities appear to be composed of exotic matter that exists in a state of quantum superposition. They can phase between dimensions, explaining their ability to appear and disappear at will. Their "hunger" isn't biological - it's a fundamental force that seeks to reduce all organized matter and energy to its base quantum state.

Each entity we've examined shows signs of having once been something else. Twisted fragments of DNA, corrupted technological components, even traces of neural patterns from various species. The Swarm doesn't just destroy - it incorporates, corrupts, and repurposes everything it encounters.

Most disturbing is the discovery of human genetic material in recent specimens. The colonies that fell months ago... their populations weren't just killed. They were absorbed, their essence twisted into new forms of horror.

We're not just fighting an invasion. We're fighting the universe's own tendency toward chaos, given intelligence and malevolent purpose. Every victory against them is a victory for order, for life, for the very concept of existence itself.

But I fear we're only delaying the inevitable. How do you fight entropy itself?`,
      chapter: 2,
      unlockCondition: { type: 'enemy_kills', value: 50, description: 'Defeat 50 enemies' },
      isSecret: false,
      category: LoreCategory.ENEMY_INTEL
    });

    lore.set('bastion_technology', {
      id: 'bastion_technology',
      title: 'Defensive Technologies',
      content: `TECHNICAL MANUAL - BASTION DEFENSE SYSTEMS
Compiled by Chief Engineer Marcus Chen

Our survival depends on understanding and maximizing our defensive capabilities. Each system has been designed to exploit known weaknesses in Swarm entities:

KINETIC TURRETS: Standard projectile weapons using depleted uranium rounds. Effective against basic Swarm forms due to their high-density impact disrupting quantum coherence.

PLASMA CANNONS: Superheated matter weapons that can damage Swarm entities across multiple dimensional phases. Slower rate of fire but devastating against heavily corrupted forms.

LASER ARRAYS: Coherent light weapons that can track fast-moving targets. The photon stream disrupts the exotic matter bonds that hold Swarm entities together.

MISSILE SYSTEMS: Long-range guided weapons with quantum-disruption warheads. Capable of area denial and can target entities attempting to phase-shift.

BARRIER WALLS: Reinforced structures using quantum-locked materials. While not impenetrable, they force Swarm entities to remain in our dimensional phase to attack, making them vulnerable.

SLOW FIELD GENERATORS: Experimental technology that creates localized time dilation fields. Slows Swarm movement by forcing them to experience accelerated entropy.

Each system requires careful resource management. The exotic materials needed for ammunition and maintenance are finite. Every shot must count, every barrier must be placed with precision.

Remember: we're not just buying time - we're proving that organized resistance is possible. Every successful defense sends a signal to any surviving human outposts that the fight continues.`,
      chapter: 2,
      unlockCondition: { type: 'structures_built', value: 20, description: 'Build 20 structures' },
      isSecret: false,
      category: LoreCategory.TECHNOLOGY
    });

    lore.set('commander_background', {
      id: 'commander_background',
      title: 'The Commander\'s Burden',
      content: `PERSONAL LOG - COMMANDER [CLASSIFIED]
Entry Date: 2157.08.22

They call me "Commander" now, but I remember when I was just Lieutenant Sarah Chen, fresh out of the Colonial Defense Academy. That feels like a lifetime ago, before the Swarm, before the fall of Terra Nova, before I watched entire star systems go dark.

I wasn't supposed to be in command. Admiral Morrison was supposed to lead this defense. General Reyes was supposed to coordinate our resistance. Dr. Hawthorne was supposed to find a scientific solution. They're all gone now, consumed by the very enemy they tried to understand.

The weight of command is crushing. Every decision I make determines who lives and who dies. Every defensive position I choose could be the difference between humanity's survival and extinction. The civilians look to me for hope, the soldiers look to me for orders, and the scientists look to me for impossible miracles.

But I've learned something in these dark months: leadership isn't about having all the answers. It's about making the hard choices when there are no good options. It's about standing firm when everything around you is falling apart. It's about giving others something to believe in, even when your own faith wavers.

The Swarm thinks it understands us. It sees our fear, our desperation, our mortality. But it doesn't understand our greatest strength: we refuse to give up. Even when facing the impossible, even when staring into the abyss of our own extinction, we fight.

Not because we think we can win, but because surrender is not in our nature.

I am the Last Commander of the Last Bastion. And I will hold this line until my last breath.`,
      chapter: 3,
      unlockCondition: { type: 'wave', value: 10, description: 'Survive 10 waves' },
      isSecret: false,
      category: LoreCategory.CHARACTERS
    });

    lore.set('tactical_cards', {
      id: 'tactical_cards',
      title: 'Tactical Response Protocols',
      content: `STRATEGIC OPERATIONS MANUAL - TACTICAL CARDS SYSTEM
Developed by the Last Bastion War Council

In the chaos of Swarm attacks, traditional command structures break down. Communication lines fail, officers fall, and split-second decisions must be made by whoever is available. The Tactical Cards system was developed to address this critical weakness.

Each card represents a pre-authorized emergency protocol that can be activated by any qualified personnel. These aren't just weapons or equipment - they're concentrated tactical solutions developed by our best strategic minds.

INSTANT PROTOCOLS: Emergency responses for immediate threats. Airstrikes, EMP bursts, emergency repairs. When the situation is desperate, these cards can turn the tide in seconds.

PASSIVE PROTOCOLS: Ongoing tactical advantages. Enhanced targeting systems, improved armor, accelerated repair protocols. These represent temporary technological breakthroughs that our engineers can implement under battlefield conditions.

STRUCTURAL PROTOCOLS: Emergency construction and fortification. When standard defenses fail, these cards allow for rapid deployment of specialized defensive structures.

UPGRADE PROTOCOLS: Field modifications to existing systems. Our engineers have developed ways to enhance our defenses using salvaged Swarm technology and battlefield innovations.

The cards themselves are quantum-encrypted data storage devices containing compressed tactical information. When activated, they interface with our command systems to implement complex strategies instantly.

Remember: these protocols represent the accumulated wisdom of humanity's greatest military minds. Use them wisely - each card is irreplaceable, and the knowledge to create new ones died with Terra Command.

In the darkest hour, when all seems lost, remember that you carry the tactical genius of our entire species in your hands.`,
      chapter: 3,
      unlockCondition: { type: 'special_event', value: 1, description: 'Play your first tactical card' },
      isSecret: false,
      category: LoreCategory.TECHNOLOGY
    });

    lore.set('swarm_evolution', {
      id: 'swarm_evolution',
      title: 'Enemy Adaptation Patterns',
      content: `THREAT ASSESSMENT REPORT - INTELLIGENCE DIVISION
Classification: EYES ONLY

The Swarm is learning. Each wave shows increased tactical sophistication, suggesting a collective intelligence that adapts to our defensive strategies.

WAVE PATTERN ANALYSIS:
- Early waves: Disorganized assault, basic entities only
- Mid-stage waves: Coordinated attacks, mixed entity types
- Advanced waves: Complex strategies, specialized entities, apparent leadership hierarchy

OBSERVED ADAPTATIONS:
1. Route Optimization: Swarm entities now probe for weaknesses before committing to full assault
2. Defensive Countermeasures: New entity types show resistance to previously effective weapons
3. Tactical Coordination: Evidence of communication between entities during combat
4. Resource Denial: Attempts to target our supply lines and manufacturing capabilities

ENTITY EVOLUTION:
Basic Grunts have given way to specialized forms:
- Heavy Assault variants with enhanced armor
- Fast Attack forms with improved mobility
- Flying entities that bypass ground defenses
- Stealth variants that avoid detection
- Tank forms with massive destructive capability
- Swarm clusters that overwhelm through numbers

Most concerning is the appearance of what we're calling "Boss" entities - massive forms that seem to coordinate other Swarm units. These may represent the emergence of true Swarm intelligence, not just instinctive behavior.

STRATEGIC IMPLICATIONS:
The enemy is not just adapting to our tactics - it's evolving beyond our understanding. Each victory teaches it new ways to defeat us. We're not just fighting a war of attrition; we're in an evolutionary arms race with an entity that learns faster than we can adapt.

Our only advantage is unpredictability. The Tactical Cards system may be our salvation - by introducing random elements and unconventional strategies, we can stay ahead of the Swarm's adaptation cycle.

For now.`,
      chapter: 4,
      unlockCondition: { type: 'wave', value: 15, description: 'Survive 15 waves' },
      isSecret: false,
      category: LoreCategory.ENEMY_INTEL
    });

    lore.set('hope_signal', {
      id: 'hope_signal',
      title: 'Signal from the Void',
      content: `COMMUNICATION LOG - DEEP SPACE ARRAY
Date: 2157.11.03
Operator: Specialist Maria Santos

Commander, you need to hear this. We've been monitoring deep space frequencies, hoping to find other survivors. Most of what we pick up is just cosmic background radiation and the horrible silence where our colonies used to be.

But today... today we received something different.

It's faint, heavily encrypted, but definitely human in origin. The signal is coming from the Vega system - that's deep in Swarm territory, a sector we thought was completely lost months ago.

I've been working on decryption for hours. Most of it is corrupted, but I've managed to piece together fragments:

"...Resistance cell Alpha-7... still operational... discovered Swarm weakness... quantum resonance frequency... if anyone receives this..."

"...underground facility... protected by... interference pattern... they can't detect us when..."

"...working on a weapon... theoretical possibility... turn their own entropy against them..."

"...Last Bastion... if you're still out there... don't give up... we're coming..."

Commander, there are others. Somewhere in the darkness, human ingenuity is still fighting back. They've found something - a weakness we can exploit, a way to turn the tide.

We're not alone. We're not the last. And maybe, just maybe, we're not fighting a hopeless battle.

The signal cuts off there, but it's enough. It's hope, Commander. Real, tangible hope.

Keep fighting. Keep holding the line. Help is coming.`,
      chapter: 5,
      unlockCondition: { type: 'wave', value: 20, description: 'Survive 20 waves' },
      isSecret: false,
      category: LoreCategory.WORLD_BUILDING
    });

    // Secret entries
    lore.set('quantum_weapon', {
      id: 'quantum_weapon',
      title: 'Project Prometheus',
      content: `[CLASSIFIED] - EYES ONLY - COMMANDER AUTHORIZATION REQUIRED

Dr. Vasquez's final research notes, recovered from her laboratory after the breach:

"I've done it. I've found the key to defeating the Swarm, but the cost... the cost may be everything we're fighting to protect.

The Swarm entities exist in quantum superposition - they're simultaneously matter and energy, order and chaos. But this also means they're vulnerable to quantum collapse on a massive scale.

Project Prometheus is a quantum resonance weapon that can force Swarm entities across an entire sector to collapse into a single quantum state. The energy release would be... catastrophic. It would destroy the Swarm, but it would also sterilize every planet in the target area.

The weapon requires a quantum consciousness to operate - a human mind linked directly to the quantum field. The operator would experience every death, every moment of destruction across light-years of space. No human psyche could survive the process intact.

But it would work. It would end the Swarm threat permanently.

I've hidden the research data in the Bastion's quantum core. If the worst happens, if we're about to fall, someone will have to make the choice. Save humanity by destroying everything we've built, or let the Swarm consume the universe.

I pray that choice never has to be made. But if it does... remember that sometimes the greatest victory requires the ultimate sacrifice.

The data is encrypted with my personal quantum signature. Only someone who truly understands the weight of this decision will be able to access it.

May God forgive us for what we've created."`,
      chapter: 6,
      unlockCondition: { type: 'special_event', value: 100, description: 'Achieve perfect defense rating' },
      isSecret: true,
      category: LoreCategory.TECHNOLOGY
    });

    return lore;
  }

  public checkUnlockConditions(gameStats: any): string[] {
    const newlyUnlocked: string[] = [];

    this.loreDatabase.forEach((entry, id) => {
      if (this.unlockedEntries.has(id)) {
        return; // Already unlocked
      }

      if (this.isConditionMet(entry.unlockCondition, gameStats)) {
        this.unlockedEntries.add(id);
        newlyUnlocked.push(id);
      }
    });

    return newlyUnlocked;
  }

  private isConditionMet(condition: LoreUnlockCondition, gameStats: any): boolean {
    switch (condition.type) {
      case 'wave':
        return gameStats.currentWave >= condition.value;
      case 'enemy_kills':
        return gameStats.totalEnemyKills >= condition.value;
      case 'structures_built':
        return gameStats.totalStructuresBuilt >= condition.value;
      case 'money_earned':
        return gameStats.totalMoneyEarned >= condition.value;
      case 'special_event':
        return gameStats.specialEvents >= condition.value;
      default:
        return false;
    }
  }

  public getLoreEntry(id: string): LoreEntry | null {
    if (!this.unlockedEntries.has(id)) {
      return null; // Entry not unlocked
    }
    return this.loreDatabase.get(id) || null;
  }

  public getUnlockedEntries(): LoreEntry[] {
    const entries: LoreEntry[] = [];
    
    this.unlockedEntries.forEach(id => {
      const entry = this.loreDatabase.get(id);
      if (entry) {
        entries.push(entry);
      }
    });

    // Sort by chapter and then by unlock order
    return entries.sort((a, b) => {
      if (a.chapter !== b.chapter) {
        return a.chapter - b.chapter;
      }
      return a.title.localeCompare(b.title);
    });
  }

  public getEntriesByCategory(category: LoreCategory): LoreEntry[] {
    return this.getUnlockedEntries().filter(entry => entry.category === category);
  }

  public getEntriesByChapter(chapter: number): LoreEntry[] {
    return this.getUnlockedEntries().filter(entry => entry.chapter === chapter);
  }

  public getLoreState(): LoreState {
    return {
      currentChapter: this.getCurrentChapter(),
      unlockedEntries: Array.from(this.unlockedEntries),
      totalEntries: this.loreDatabase.size
    };
  }

  private getCurrentChapter(): number {
    let maxChapter = 1;
    this.unlockedEntries.forEach(id => {
      const entry = this.loreDatabase.get(id);
      if (entry && entry.chapter > maxChapter) {
        maxChapter = entry.chapter;
      }
    });
    return maxChapter;
  }

  public getProgress(): { unlocked: number; total: number; percentage: number } {
    const unlocked = this.unlockedEntries.size;
    const total = this.loreDatabase.size;
    const percentage = Math.round((unlocked / total) * 100);
    
    return { unlocked, total, percentage };
  }

  public getNextUnlockHints(gameStats: any): Array<{ entry: LoreEntry; progress: number }> {
    const hints: Array<{ entry: LoreEntry; progress: number }> = [];

    this.loreDatabase.forEach((entry, id) => {
      if (this.unlockedEntries.has(id) || entry.isSecret) {
        return; // Skip unlocked or secret entries
      }

      const progress = this.calculateProgress(entry.unlockCondition, gameStats);
      if (progress > 0) {
        hints.push({ entry, progress });
      }
    });

    return hints.sort((a, b) => b.progress - a.progress);
  }

  private calculateProgress(condition: LoreUnlockCondition, gameStats: any): number {
    let current = 0;
    
    switch (condition.type) {
      case 'wave':
        current = gameStats.currentWave;
        break;
      case 'enemy_kills':
        current = gameStats.totalEnemyKills;
        break;
      case 'structures_built':
        current = gameStats.totalStructuresBuilt;
        break;
      case 'money_earned':
        current = gameStats.totalMoneyEarned;
        break;
      case 'special_event':
        current = gameStats.specialEvents;
        break;
    }

    return Math.min(100, Math.round((current / condition.value) * 100));
  }

  public exportLoreData(): any {
    return {
      unlockedEntries: Array.from(this.unlockedEntries),
      timestamp: Date.now()
    };
  }

  public importLoreData(data: any): void {
    if (data.unlockedEntries && Array.isArray(data.unlockedEntries)) {
      this.unlockedEntries = new Set(data.unlockedEntries);
    }
  }
}