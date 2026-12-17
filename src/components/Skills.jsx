import { contacts, skills } from '../assets/portfolioData.json'
import { External, Section } from './Shared'

export default function Skills() {
  return (
    <Section id="skills" title="Technical Skills">
      <dl>
        {skills.map((group) => (
          <div key={group.id} className="skill">
            <dt>{group.title}</dt>
            <dd>{group.items.join(' · ')}</dd>
          </div>
        ))}
      </dl>
      <External href={contacts.leetcode}>LeetCode profile</External>
    </Section>
  )
}
