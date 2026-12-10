import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import org.gradle.api.file.FileSystemOperations
import javax.inject.Inject

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.gudduprepper.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.gudduprepper.app"
        minSdk = 26
        targetSdk = 35
        versionCode = providers.environmentVariable("GUDDU_VERSION_CODE").orElse("1").get().toInt()
        versionName = providers.environmentVariable("GUDDU_VERSION_NAME").orElse("1.0.0").get()
    }
    buildTypes {
        debug { applicationIdSuffix = ".preview" }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
kotlin {
    compilerOptions { jvmTarget.set(JvmTarget.JVM_17) }
}
abstract class BundleCurriculum : DefaultTask() {
    @get:InputFiles
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val content: ConfigurableFileCollection

    @get:OutputDirectory
    abstract val outputDirectory: DirectoryProperty

    @get:Inject
    abstract val fileSystem: FileSystemOperations

    @TaskAction
    fun bundle() {
        fileSystem.sync {
            from(content)
            into(outputDirectory)
        }
    }
}

androidComponents {
    onVariants { variant ->
        val name = variant.name.replaceFirstChar { it.uppercaseChar() }
        val bundle = tasks.register<BundleCurriculum>("bundle${name}Curriculum") {
            content.from(fileTree("../../data") { include("*.json") })
            content.from(fileTree("../../public") { include("india.svg", "allegories.svg") })
        }
        variant.sources.assets?.addGeneratedSourceDirectory(bundle, BundleCurriculum::outputDirectory)
    }
}
