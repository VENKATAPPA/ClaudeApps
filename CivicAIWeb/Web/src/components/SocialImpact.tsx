import { motion } from 'framer-motion'
import { Users, Building2, Leaf, TrendingUp } from 'lucide-react'

const SocialImpact = () => {
  const impacts = [
    {
      icon: Users,
      title: 'Citizens Protected',
      value: '2.5M+',
      description: 'People benefiting from safer roads and cleaner cities',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Building2,
      title: 'Cities Connected',
      value: '45+',
      description: 'Municipalities using CivicEye AI platform globally',
      color: 'from-cyan-500 to-green-500',
    },
    {
      icon: Leaf,
      title: 'Environment Improved',
      value: '30%',
      description: 'Increase in green coverage and environmental scores',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: TrendingUp,
      title: 'Cost Savings',
      value: '$450M+',
      description: 'Total infrastructure savings and efficiency gains',
      color: 'from-emerald-500 to-lime-500',
    },
  ]

  return (
    <section className="relative py-20 overflow-hidden bg-gradient-to-b from-transparent via-green-500/5 to-transparent">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-green-500 bg-clip-text text-transparent">
              Global Impact
            </span>
          </h2>
          <p className="text-gray-400 text-lg">
            Transforming cities and improving lives worldwide
          </p>
        </motion.div>

        {/* Impact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {impacts.map((impact, index) => {
            const Icon = impact.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group relative"
                whileHover={{ scale: 1.05 }}
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity blur-xl" style={{
                  backgroundImage: `linear-gradient(to right, var(--tw-gradient-from), var(--tw-gradient-to))`,
                  '--tw-gradient-from': `var(--gradient-from-${index})`,
                  '--tw-gradient-to': `var(--gradient-to-${index})`,
                } as any} />
                
                <div className="relative p-8 rounded-2xl glass border border-green-500/30 group-hover:border-green-500/60 transition-all overflow-hidden">
                  {/* Background Gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${impact.color} opacity-5 group-hover:opacity-10 transition-opacity`} />
                  
                  <div className="relative">
                    {/* Icon */}
                    <div className="mb-6">
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${impact.color} flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all transform group-hover:scale-110`}>
                        <Icon size={28} className="text-white" />
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="text-lg font-semibold text-white mb-2">
                      {impact.title}
                    </h3>
                    <motion.p
                      className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-green-500 bg-clip-text text-transparent mb-2"
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      transition={{ delay: index * 0.1 + 0.2 }}
                    >
                      {impact.value}
                    </motion.p>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      {impact.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default SocialImpact
